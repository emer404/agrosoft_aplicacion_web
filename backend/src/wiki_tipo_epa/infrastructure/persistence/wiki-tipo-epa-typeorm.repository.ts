import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { WikiTipoEpa } from '../../domain/entities/wiki-tipo-epa.entity';
import type { WikiTipoEpaRepository, FiltrosWikiTipoEpa } from '../../domain/ports/wiki-tipo-epa-repository.port';
import { WikiTipoEpaOrmEntity } from './wiki-tipo-epa.orm-entity';
import {
  construirPaginacion,
  construirWhere,
  type TipoFiltro,
} from '../../../shared/infrastructure/persistence/filtros';

/** Campos por los que se puede filtrar GET /wiki-tipos-epa. */
const FILTROS: Record<string, TipoFiltro> = {};

/** Adaptador TypeORM del puerto WikiTipoEpaRepository. */
@Injectable()
export class WikiTipoEpaTypeOrmRepository implements WikiTipoEpaRepository {
  constructor(
    @InjectRepository(WikiTipoEpaOrmEntity)
    private readonly repo: Repository<WikiTipoEpaOrmEntity>,
  ) {}

  /** Usa el EntityManager de la transacción si llega uno. */
  private r(manager?: unknown): Repository<WikiTipoEpaOrmEntity> {
    return manager instanceof EntityManager ? manager.getRepository(WikiTipoEpaOrmEntity) : this.repo;
  }

  private toDomain(e: WikiTipoEpaOrmEntity): WikiTipoEpa {
    return WikiTipoEpa.reconstruir({
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      tipoEpaEnum: e.tipoEpaEnum,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
      deletedAt: e.deletedAt,
    });
  }

  private toOrm(entidad: WikiTipoEpa): Partial<WikiTipoEpaOrmEntity> {
    const d = entidad.datos;
    return {
      nombre: d.nombre,
      descripcion: d.descripcion,
      tipoEpaEnum: d.tipoEpaEnum,
    };
  }

  async crear(entidad: WikiTipoEpa, manager?: unknown): Promise<WikiTipoEpa> {
    const repo = this.r(manager);
    const guardado = await repo.save(repo.create(this.toOrm(entidad)));
    return (await this.buscar(guardado.id, manager)) as WikiTipoEpa;
  }

  async buscar(clave: number, manager?: unknown): Promise<WikiTipoEpa | null> {
    const e = await this.r(manager).findOneBy({ id: clave });
    return e ? this.toDomain(e) : null;
  }

  async listar(filtros?: FiltrosWikiTipoEpa, manager?: unknown): Promise<WikiTipoEpa[]> {
    const { take, skip } = construirPaginacion(filtros);
    const filas = await this.r(manager).find({
      where: construirWhere(filtros, FILTROS),
      order: { id: 'DESC' },
      take,
      skip,
    });
    return filas.map((e) => this.toDomain(e));
  }

  async actualizar(entidad: WikiTipoEpa, manager?: unknown): Promise<WikiTipoEpa> {
    const id = entidad.id as number;
    await this.r(manager).update(id, this.toOrm(entidad) as never);
    return (await this.buscar(id, manager)) as WikiTipoEpa;
  }

  async eliminar(clave: number, manager?: unknown): Promise<boolean> {
    const r = await this.r(manager).softDelete({ id: clave });
    return (r.affected ?? 0) > 0;
  }
}
