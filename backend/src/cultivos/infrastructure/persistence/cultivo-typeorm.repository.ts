import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Cultivo } from '../../domain/entities/cultivo.entity';
import type { CultivoRepositoryPort } from '../../domain/ports/cultivo.repository.port';
import { LoteOrmEntity } from '../../../lotes/infrastructure/persistence/lote.orm-entity';
import { SubloteOrmEntity } from '../../../sublotes/infrastructure/persistence/sublote.orm-entity';
import { CultivoOrmEntity } from './cultivo.orm-entity';

type NombresConEstado = { nombre: string; eliminado: boolean };

@Injectable()
export class CultivoTypeOrmRepository implements CultivoRepositoryPort {
  constructor(
    @InjectRepository(CultivoOrmEntity)
    private readonly repository: Repository<CultivoOrmEntity>,
  ) {}

  private aDominio(
    c: CultivoOrmEntity,
    lotes: Map<number, NombresConEstado>,
    sublotes: Map<number, NombresConEstado>,
  ): Cultivo {
    const lote = lotes.get(c.loteId);
    const subloteId = c.subloteId ?? c.sublote?.id ?? null;
    const sublote = subloteId === null ? undefined : sublotes.get(subloteId);
    return new Cultivo({
      id: c.id,
      nombreCultivo: c.nombreCultivo,
      tipoCultivo: c.tipoCultivo,
      variedad: c.variedad,
      loteId: c.loteId,
      subloteId,
      areaSembrada: c.areaSembrada,
      fechaSiembra: c.fechaSiembra,
      fechaFinalizacion: c.fechaFinalizacion,
      cantidadSembrada: c.cantidadSembrada,
      responsable: c.responsable,
      estado: c.estado,
      descripcion: c.descripcion,
      imgCultivo: c.imgCultivo,
      costoTotal: c.costoTotal,
      loteNombre: lote?.nombre ?? null,
      subloteNombre: sublote?.nombre ?? null,
      loteEliminado: lote?.eliminado ?? false,
      subloteEliminado: sublote?.eliminado ?? false,
    });
  }

  private aFila(c: Cultivo): Partial<CultivoOrmEntity> {
    const vacioANull = (v?: string | null) => (v === '' ? null : v);
    const fila: Partial<CultivoOrmEntity> = {
      nombreCultivo: c.nombreCultivo,
      tipoCultivo: c.tipoCultivo,
      variedad: c.variedad,
      loteId: c.loteId,
      sublote:
        c.subloteId === undefined
          ? undefined
          : c.subloteId === null
            ? null
            : ({ id: c.subloteId } as SubloteOrmEntity),
      areaSembrada: c.areaSembrada,
      fechaSiembra: vacioANull(c.fechaSiembra),
      fechaFinalizacion: vacioANull(c.fechaFinalizacion),
      cantidadSembrada: c.cantidadSembrada,
      responsable: c.responsable,
      estado: c.estado,
      descripcion: c.descripcion,
      imgCultivo: c.imgCultivo,
      costoTotal: c.costoTotal,
    };
    Object.keys(fila).forEach((k) => {
      if ((fila as Record<string, unknown>)[k] === undefined)
        delete (fila as Record<string, unknown>)[k];
    });
    return fila;
  }

  /**
   * Nombres de lotes y sublotes incluyendo los eliminados: el cultivo conserva
   * el historial y la API avisa que el lote ya no existe.
   */
  private async nombresLotes(): Promise<Map<number, NombresConEstado>> {
    const lotes = await this.repository.manager.find(LoteOrmEntity, {
      withDeleted: true,
      select: { id: true, nombre: true, deleted_at: true },
    });
    return new Map(
      lotes.map((l) => [
        l.id,
        { nombre: l.nombre, eliminado: l.deleted_at !== null },
      ]),
    );
  }

  private async nombresSublotes(): Promise<Map<number, NombresConEstado>> {
    const sublotes = await this.repository.manager.find(SubloteOrmEntity, {
      withDeleted: true,
      select: { id: true, nombre: true, deleted_at: true },
    });
    return new Map(
      sublotes.map((s) => [
        s.id,
        { nombre: s.nombre, eliminado: s.deleted_at !== null },
      ]),
    );
  }

  /**
   * Un cultivo solo puede asociarse a un lote existente y no eliminado.
   * Si se indica sublote, debe existir y pertenecer a ese mismo lote
   * (evita cultivos huérfanos o con sublote de otro lote).
   */
  private async validarRelaciones(
    loteId: number | null | undefined,
    subloteId?: number | null,
  ): Promise<void> {
    if (loteId === undefined || loteId === null) {
      throw new BadRequestException(
        'El cultivo debe estar asociado a un lote.',
      );
    }

    // Sin withDeleted: los lotes con deleted_at no cuentan como existentes.
    const lote = await this.repository.manager.findOne(LoteOrmEntity, {
      where: { id: loteId },
      select: { id: true },
    });
    if (!lote) {
      throw new BadRequestException(
        `El lote ${loteId} no existe o fue eliminado.`,
      );
    }

    if (subloteId === undefined || subloteId === null) return;

    const sublote = await this.repository.manager.findOne(SubloteOrmEntity, {
      where: { id: subloteId },
      relations: { lote: true },
      select: { id: true, lote: { id: true } },
    });
    if (!sublote) {
      throw new BadRequestException(
        `El sublote ${subloteId} no existe o fue eliminado.`,
      );
    }
    if (sublote.lote?.id !== loteId) {
      throw new BadRequestException(
        `El sublote ${subloteId} no pertenece al lote ${loteId}.`,
      );
    }
  }

  /** Igual que en escritorio: la cosecha no puede ser anterior a la siembra. */
  private validarFechas(
    siembra?: string | null,
    cosecha?: string | null,
  ): void {
    if (siembra && cosecha && new Date(cosecha) < new Date(siembra)) {
      throw new BadRequestException(
        'La fecha de cosecha no puede ser anterior a la siembra.',
      );
    }
  }

  async crear(cultivo: Cultivo): Promise<Cultivo> {
    await this.validarRelaciones(cultivo.loteId, cultivo.subloteId);
    this.validarFechas(cultivo.fechaSiembra, cultivo.fechaFinalizacion);
    const entity = this.repository.create({
      estado: 'Sembrado',
      costoTotal: 0,
      ...this.aFila(cultivo),
    });
    const resultado = await this.repository.save(entity);
    return (await this.obtenerPorId(resultado.id))!;
  }

  async obtenerTodos(): Promise<Cultivo[]> {
    const [cultivos, lotes, sublotes] = await Promise.all([
      this.repository.find({ order: { id: 'ASC' } }),
      this.nombresLotes(),
      this.nombresSublotes(),
    ]);
    return cultivos.map((c) => this.aDominio(c, lotes, sublotes));
  }

  async obtenerPorId(id: number): Promise<Cultivo | null> {
    const cultivo = await this.repository.findOne({ where: { id } });
    if (!cultivo) return null;
    const [lotes, sublotes] = await Promise.all([
      this.nombresLotes(),
      this.nombresSublotes(),
    ]);
    return this.aDominio(cultivo, lotes, sublotes);
  }

  async actualizar(cultivo: Cultivo): Promise<Cultivo> {
    const actual = await this.repository.findOne({
      where: { id: cultivo.id! },
    });
    if (!actual) {
      throw new NotFoundException(`No existe el cultivo ${cultivo.id}`);
    }

    // Solo se valida lo que cambia: una edición de otros campos no falla por
    // un lote que fue eliminado después de registrar el cultivo.
    if (cultivo.loteId !== undefined || cultivo.subloteId !== undefined) {
      const loteId = cultivo.loteId ?? actual.loteId;
      const subloteId =
        cultivo.subloteId !== undefined
          ? cultivo.subloteId
          : (actual.subloteId ?? null);
      await this.validarRelaciones(loteId, subloteId);
    }

    this.validarFechas(
      cultivo.fechaSiembra ?? actual.fechaSiembra,
      cultivo.fechaFinalizacion ?? actual.fechaFinalizacion,
    );
    await this.repository.save({ id: cultivo.id, ...this.aFila(cultivo) });
    return (await this.obtenerPorId(cultivo.id!))!;
  }

  /** Borrado lógico: el historial del cultivo se conserva. */
  async eliminar(id: number): Promise<void> {
    await this.repository.softDelete(id);
  }
}
