import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Lote } from '../../domain/entities/lote.entity';
import type { LoteRepositoryPort } from '../../domain/ports/lote.repository.port';
import { SubloteOrmEntity } from '../../../sublotes/infrastructure/persistence/sublote.orm-entity';
import { LoteOrmEntity } from './lote.orm-entity';

@Injectable()
export class LoteTypeOrmRepository implements LoteRepositoryPort {
  constructor(
    @InjectRepository(LoteOrmEntity)
    private readonly repository: Repository<LoteOrmEntity>,
  ) {}

  /** Convierte la fila de la base de datos en la entidad del dominio. */
  private aDominio(l: LoteOrmEntity): Lote {
    return new Lote({
      id: l.id,
      nombre: l.nombre,
      ubicacion: l.ubicacion,
      areaHa: Number(l.areaHa),
      responsable: l.responsable,
      estado: l.estado,
      areaM2: l.areaM2,
      geom: l.geom,
      centroide: l.centroide,
      descripcion: l.descripcion,
    });
  }

  /** Solo los campos que llegaron (en una edición parcial no se borran los demás). */
  private aFila(lote: Lote): Partial<LoteOrmEntity> {
    const fila: Partial<LoteOrmEntity> = {
      nombre: lote.nombre,
      ubicacion: lote.ubicacion,
      areaHa: lote.areaHa,
      responsable: lote.responsable,
      estado: lote.estado,
      areaM2:
        lote.areaM2 ??
        (lote.areaHa !== undefined ? lote.areaHa * 10000 : undefined),
      geom: lote.geom,
      centroide: lote.centroide,
      descripcion: lote.descripcion,
    };
    Object.keys(fila).forEach((k) => {
      if ((fila as Record<string, unknown>)[k] === undefined) delete (fila as Record<string, unknown>)[k];
    });
    return fila;
  }

  async crear(lote: Lote): Promise<Lote> {
    const entity = this.repository.create({
      estado: 'Activo',
      ...this.aFila(lote),
    });
    const resultado = await this.repository.save(entity);
    return this.aDominio(resultado);
  }

  async obtenerTodos(): Promise<Lote[]> {
    const lotes = await this.repository.find({ order: { id: 'ASC' } });
    return lotes.map((l) => this.aDominio(l));
  }

  async obtenerPorId(id: number): Promise<Lote | null> {
    const lote = await this.repository.findOne({ where: { id } });
    return lote ? this.aDominio(lote) : null;
  }

  async actualizar(lote: Lote): Promise<Lote> {
    const existe = await this.repository.findOne({ where: { id: lote.id! } });
    if (!existe) throw new NotFoundException(`No existe el lote ${lote.id}`);
    await this.repository.update(lote.id!, this.aFila(lote));
    return (await this.obtenerPorId(lote.id!))!;
  }

  /**
   * Igual que en escritorio: al eliminar un lote también se eliminan sus sublotes.
   * Se usa borrado lógico (deleted_at) para no romper cultivos ni historiales.
   */
  async eliminar(id: number): Promise<void> {
    await this.repository.manager.transaction(async (em) => {
      const sublotes = await em.find(SubloteOrmEntity, {
        where: { lote: { id } },
        select: { id: true },
      });
      if (sublotes.length > 0) {
        await em.softDelete(
          SubloteOrmEntity,
          sublotes.map((s) => s.id),
        );
      }
      await em.softDelete(LoteOrmEntity, id);
    });
  }
}
