import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Sublote } from '../../domain/entities/sublote.entity';
import type { SubloteRepositoryPort } from '../../domain/ports/sublote.repository.port';
import { LoteOrmEntity } from '../../../lotes/infrastructure/persistence/lote.orm-entity';
import { SubloteOrmEntity } from './sublote.orm-entity';

@Injectable()
export class SubloteTypeOrmRepository implements SubloteRepositoryPort {
  constructor(
    @InjectRepository(SubloteOrmEntity)
    private readonly repository: Repository<SubloteOrmEntity>,
  ) {}

  private aDominio(s: SubloteOrmEntity): Sublote {
    const cultivos = (s.cultivos ?? [])
      .map((c) => c.nombreCultivo)
      .filter(Boolean);
    return new Sublote({
      id: s.id,
      nombre: s.nombre,
      loteId: s.lote ? s.lote.id : 0,
      areaHa: Number(s.areaHa),
      fechaSiembra: s.fechaSiembra,
      responsable: s.responsable,
      estado: s.estado,
      cultivo: cultivos.length > 0 ? cultivos.join(', ') : 'Sin cultivo',
      areaM2: s.areaM2,
      geom: s.geom,
      centroide: s.centroide,
      descripcion: s.descripcion,
    });
  }

  private aFila(s: Sublote): Partial<SubloteOrmEntity> {
    const fila: Partial<SubloteOrmEntity> = {
      nombre: s.nombre,
      lote:
        s.loteId !== undefined
          ? ({ id: s.loteId } as LoteOrmEntity)
          : undefined,
      areaHa: s.areaHa,
      fechaSiembra: s.fechaSiembra === '' ? null : s.fechaSiembra,
      responsable: s.responsable,
      estado: s.estado,
      areaM2:
        s.areaM2 ?? (s.areaHa !== undefined ? s.areaHa * 10000 : undefined),
      geom: s.geom,
      centroide: s.centroide,
      descripcion: s.descripcion,
    };
    Object.keys(fila).forEach((k) => {
      if ((fila as Record<string, unknown>)[k] === undefined) delete (fila as Record<string, unknown>)[k];
    });
    return fila;
  }

  /**
   * Regla de la app de escritorio: la suma de las áreas de los sublotes
   * no puede superar el área del lote.
   */
  private async validarArea(
    loteId: number,
    areaHa: number,
    excluirId?: number,
  ): Promise<void> {
    const lote = await this.repository.manager.findOne(LoteOrmEntity, {
      where: { id: loteId },
    });
    if (!lote) throw new BadRequestException(`No existe el lote ${loteId}`);
    const sublotes = await this.repository.find({
      where: { lote: { id: loteId } },
    });
    const usado = sublotes
      .filter((s) => s.id !== excluirId)
      .reduce((total, s) => total + Number(s.areaHa ?? 0), 0);
    if (usado + areaHa > Number(lote.areaHa) + 0.0001) {
      throw new BadRequestException(
        `El área de los sublotes (${(usado + areaHa).toFixed(2)} ha) supera el área del lote (${lote.areaHa} ha).`,
      );
    }
  }

  async crear(sublote: Sublote): Promise<Sublote> {
    await this.validarArea(sublote.loteId, sublote.areaHa ?? 0);
    const entity = this.repository.create({
      estado: 'Activo',
      ...this.aFila(sublote),
    });
    const resultado = await this.repository.save(entity);
    return (await this.obtenerPorId(resultado.id))!;
  }

  async obtenerTodos(): Promise<Sublote[]> {
    const sublotes = await this.repository.find({
      relations: { lote: true, cultivos: true },
      order: { id: 'ASC' },
    });
    return sublotes.map((s) => this.aDominio(s));
  }

  async obtenerPorId(id: number): Promise<Sublote | null> {
    const sublote = await this.repository.findOne({
      where: { id },
      relations: { lote: true, cultivos: true },
    });
    return sublote ? this.aDominio(sublote) : null;
  }

  async actualizar(sublote: Sublote): Promise<Sublote> {
    const actual = await this.repository.findOne({
      where: { id: sublote.id! },
      relations: { lote: true },
    });
    if (!actual) {
      throw new NotFoundException(`No existe el sublote ${sublote.id}`);
    }
    const loteId = sublote.loteId ?? actual.lote?.id;
    const area = sublote.areaHa ?? Number(actual.areaHa);
    if (loteId !== undefined) await this.validarArea(loteId, area, actual.id);
    await this.repository.save({ id: sublote.id, ...this.aFila(sublote) });
    return (await this.obtenerPorId(sublote.id!))!;
  }

  /** Borrado lógico: los cultivos que estaban en el sublote no se pierden. */
  async eliminar(id: number): Promise<void> {
    await this.repository.softDelete(id);
  }
}
