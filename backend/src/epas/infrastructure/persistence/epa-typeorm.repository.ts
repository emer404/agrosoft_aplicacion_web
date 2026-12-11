import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { Epa } from '../../domain/entities/epa.entity';
import type { EpaRepository, FiltrosEpa } from '../../domain/ports/epa-repository.port';
import { EpaOrmEntity } from './epa.orm-entity';
import {
  construirPaginacion,
  construirWhere,
  type TipoFiltro,
} from '../../../shared/infrastructure/persistence/filtros';

/** Campos por los que se puede filtrar GET /epas. */
const FILTROS: Record<string, TipoFiltro> = {
  tipoEpa: 'string',
  severidad: 'string',
  creadoPorUsuarioId: 'number'
};

/** Adaptador TypeORM del puerto EpaRepository. */
@Injectable()
export class EpaTypeOrmRepository implements EpaRepository {
  constructor(
    @InjectRepository(EpaOrmEntity)
    private readonly repo: Repository<EpaOrmEntity>,
  ) {}

  /** Usa el EntityManager de la transacción si llega uno. */
  private r(manager?: unknown): Repository<EpaOrmEntity> {
    return manager instanceof EntityManager ? manager.getRepository(EpaOrmEntity) : this.repo;
  }

  private toDomain(e: EpaOrmEntity): Epa {
    return Epa.reconstruir({
      id: e.id,
      nombre: e.nombre,
      tipoEpa: e.tipoEpa,
      nombreCientifico: e.nombreCientifico,
      agenteCausal: e.agenteCausal,
      severidad: e.severidad,
      incidencia: e.incidencia,
      ultimaDeteccion: e.ultimaDeteccion,
      cultivosAfectados: e.cultivosAfectados,
      descripcion: e.descripcion,
      sintomas: e.sintomas,
      manejoYControl: e.manejoYControl,
      mesesProbables: e.mesesProbables,
      temporadas: e.temporadas,
      notasEstacionalidad: e.notasEstacionalidad,
      fotosSintomas: e.fotosSintomas,
      fotosGenerales: e.fotosGenerales,
      tags: e.tags,
      creadoPorUsuarioId: e.creadoPorUsuarioId,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
      deletedAt: e.deletedAt,
    });
  }

  private toOrm(entidad: Epa): Partial<EpaOrmEntity> {
    const d = entidad.datos;
    return {
      nombre: d.nombre,
      tipoEpa: d.tipoEpa,
      nombreCientifico: d.nombreCientifico,
      agenteCausal: d.agenteCausal,
      severidad: d.severidad,
      incidencia: d.incidencia,
      ultimaDeteccion: d.ultimaDeteccion,
      cultivosAfectados: d.cultivosAfectados,
      descripcion: d.descripcion,
      sintomas: d.sintomas,
      manejoYControl: d.manejoYControl,
      mesesProbables: d.mesesProbables,
      temporadas: d.temporadas,
      notasEstacionalidad: d.notasEstacionalidad,
      fotosSintomas: d.fotosSintomas,
      fotosGenerales: d.fotosGenerales,
      tags: d.tags,
      creadoPorUsuarioId: d.creadoPorUsuarioId,
    };
  }

  async crear(entidad: Epa, manager?: unknown): Promise<Epa> {
    const repo = this.r(manager);
    const guardado = await repo.save(repo.create(this.toOrm(entidad)));
    return (await this.buscar(guardado.id, manager)) as Epa;
  }

  async buscar(clave: number, manager?: unknown): Promise<Epa | null> {
    const e = await this.r(manager).findOneBy({ id: clave });
    return e ? this.toDomain(e) : null;
  }

  async listar(filtros?: FiltrosEpa, manager?: unknown): Promise<Epa[]> {
    const { take, skip } = construirPaginacion(filtros);
    const filas = await this.r(manager).find({
      where: construirWhere(filtros, FILTROS),
      order: { id: 'DESC' },
      take,
      skip,
    });
    return filas.map((e) => this.toDomain(e));
  }

  async actualizar(entidad: Epa, manager?: unknown): Promise<Epa> {
    const id = entidad.id as number;
    await this.r(manager).update(id, this.toOrm(entidad) as never);
    return (await this.buscar(id, manager)) as Epa;
  }

  async eliminar(clave: number, manager?: unknown): Promise<boolean> {
    const r = await this.r(manager).softDelete({ id: clave });
    return (r.affected ?? 0) > 0;
  }
}
