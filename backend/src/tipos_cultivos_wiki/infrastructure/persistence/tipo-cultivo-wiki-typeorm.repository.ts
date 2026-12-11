import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { TipoCultivoWiki } from '../../domain/entities/tipo-cultivo-wiki.entity';
import type { TipoCultivoWikiRepository, FiltrosTipoCultivoWiki } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import { TipoCultivoWikiOrmEntity } from './tipo-cultivo-wiki.orm-entity';
import {
  construirPaginacion,
  construirWhere,
  type TipoFiltro,
} from '../../../shared/infrastructure/persistence/filtros';

/** Campos por los que se puede filtrar GET /tipos-cultivos-wiki. */
const FILTROS: Record<string, TipoFiltro> = {};

/** Adaptador TypeORM del puerto TipoCultivoWikiRepository. */
@Injectable()
export class TipoCultivoWikiTypeOrmRepository implements TipoCultivoWikiRepository {
  constructor(
    @InjectRepository(TipoCultivoWikiOrmEntity)
    private readonly repo: Repository<TipoCultivoWikiOrmEntity>,
  ) {}

  /** Usa el EntityManager de la transacción si llega uno. */
  private r(manager?: unknown): Repository<TipoCultivoWikiOrmEntity> {
    return manager instanceof EntityManager ? manager.getRepository(TipoCultivoWikiOrmEntity) : this.repo;
  }

  private toDomain(e: TipoCultivoWikiOrmEntity): TipoCultivoWiki {
    return TipoCultivoWiki.reconstruir({
      id: e.id,
      nombre: e.nombre,
      descripcion: e.descripcion,
      createdAt: e.createdAt,
      updatedAt: e.updatedAt,
      deletedAt: e.deletedAt,
    });
  }

  private toOrm(entidad: TipoCultivoWiki): Partial<TipoCultivoWikiOrmEntity> {
    const d = entidad.datos;
    return {
      nombre: d.nombre,
      descripcion: d.descripcion,
    };
  }

  async crear(entidad: TipoCultivoWiki, manager?: unknown): Promise<TipoCultivoWiki> {
    const repo = this.r(manager);
    const guardado = await repo.save(repo.create(this.toOrm(entidad)));
    return (await this.buscar(guardado.id, manager)) as TipoCultivoWiki;
  }

  async buscar(clave: number, manager?: unknown): Promise<TipoCultivoWiki | null> {
    const e = await this.r(manager).findOneBy({ id: clave });
    return e ? this.toDomain(e) : null;
  }

  async listar(filtros?: FiltrosTipoCultivoWiki, manager?: unknown): Promise<TipoCultivoWiki[]> {
    const { take, skip } = construirPaginacion(filtros);
    const filas = await this.r(manager).find({
      where: construirWhere(filtros, FILTROS),
      order: { id: 'DESC' },
      take,
      skip,
    });
    return filas.map((e) => this.toDomain(e));
  }

  async actualizar(entidad: TipoCultivoWiki, manager?: unknown): Promise<TipoCultivoWiki> {
    const id = entidad.id as number;
    await this.r(manager).update(id, this.toOrm(entidad) as never);
    return (await this.buscar(id, manager)) as TipoCultivoWiki;
  }

  async eliminar(clave: number, manager?: unknown): Promise<boolean> {
    const r = await this.r(manager).softDelete({ id: clave });
    return (r.affected ?? 0) > 0;
  }
}
