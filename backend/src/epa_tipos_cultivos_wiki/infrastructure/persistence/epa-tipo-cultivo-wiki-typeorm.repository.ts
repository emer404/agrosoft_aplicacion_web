import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';
import { EpaTipoCultivoWiki } from '../../domain/entities/epa-tipo-cultivo-wiki.entity';
import type { EpaTipoCultivoWikiRepository, FiltrosEpaTipoCultivoWiki } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { EpaTipoCultivoWikiOrmEntity } from './epa-tipo-cultivo-wiki.orm-entity';
import {
  construirPaginacion,
  construirWhere,
  type TipoFiltro,
} from '../../../shared/infrastructure/persistence/filtros';

/** Campos por los que se puede filtrar GET /epas-tipos-cultivo. */
const FILTROS: Record<string, TipoFiltro> = {
  epaId: 'number',
  tipoCultivoWikiId: 'number'
};

/** Adaptador TypeORM del puerto EpaTipoCultivoWikiRepository. */
@Injectable()
export class EpaTipoCultivoWikiTypeOrmRepository implements EpaTipoCultivoWikiRepository {
  constructor(
    @InjectRepository(EpaTipoCultivoWikiOrmEntity)
    private readonly repo: Repository<EpaTipoCultivoWikiOrmEntity>,
  ) {}

  /** Usa el EntityManager de la transacción si llega uno. */
  private r(manager?: unknown): Repository<EpaTipoCultivoWikiOrmEntity> {
    return manager instanceof EntityManager ? manager.getRepository(EpaTipoCultivoWikiOrmEntity) : this.repo;
  }

  private toDomain(e: EpaTipoCultivoWikiOrmEntity): EpaTipoCultivoWiki {
    return EpaTipoCultivoWiki.reconstruir({
      epaId: e.epaId,
      tipoCultivoWikiId: e.tipoCultivoWikiId,
    });
  }

  private toOrm(entidad: EpaTipoCultivoWiki): Partial<EpaTipoCultivoWikiOrmEntity> {
    const d = entidad.datos;
    return {
      epaId: d.epaId,
      tipoCultivoWikiId: d.tipoCultivoWikiId,
    };
  }

  async crear(entidad: EpaTipoCultivoWiki, manager?: unknown): Promise<EpaTipoCultivoWiki> {
    const repo = this.r(manager);
    const guardado = await repo.save(repo.create(this.toOrm(entidad)));
    return (await this.buscar({ epaId: guardado.epaId, tipoCultivoWikiId: guardado.tipoCultivoWikiId }, manager)) as EpaTipoCultivoWiki;
  }

  async buscar(clave: { epaId: number; tipoCultivoWikiId: number }, manager?: unknown): Promise<EpaTipoCultivoWiki | null> {
    // Un vínculo cuyo padre (EPA o tipo de cultivo) fue borrado lógicamente
    // ya no es visible: la FK con ON DELETE CASCADE solo dispara ante un
    // borrado físico, así que el soft-delete se compensa aquí con joins.
    const e = await this.consultaVigente(manager)
      .where('vinculo."epaId" = :epaId', { epaId: clave.epaId })
      .andWhere('vinculo."tipoCultivoWikiId" = :tipoCultivoWikiId', {
        tipoCultivoWikiId: clave.tipoCultivoWikiId,
      })
      .getOne();
    return e ? this.toDomain(e) : null;
  }

  async listar(filtros?: FiltrosEpaTipoCultivoWiki, manager?: unknown): Promise<EpaTipoCultivoWiki[]> {
    const { take, skip } = construirPaginacion(filtros);
    // Sin take()/skip() del QueryBuilder a propósito: con innerJoin a tablas
    // crudas, TypeORM pagina vía una subconsulta DISTINCT sobre el alias y
    // pierde las comillas de "epaId" (distinctAlias.vinculo_epaId), lo que
    // disparaba un 500. La tabla de vínculos es pequeña, así que el corte
    // limite/pagina se aplica en memoria sobre el resultado ya filtrado.
    const qb = this.consultaVigente(manager).orderBy('vinculo."epaId"', 'ASC');
    const where = construirWhere(filtros, FILTROS);
    if (where.epaId !== undefined) {
      qb.andWhere('vinculo."epaId" = :epaId', { epaId: where.epaId });
    }
    if (where.tipoCultivoWikiId !== undefined) {
      qb.andWhere('vinculo."tipoCultivoWikiId" = :tipoCultivoWikiId', {
        tipoCultivoWikiId: where.tipoCultivoWikiId,
      });
    }
    const filas = await qb.getMany();
    return filas.slice(skip, skip + take).map((e) => this.toDomain(e));
  }

  /**
   * Consulta base de vínculos con ambos padres vigentes.
   * Excluye relaciones huérfanas: filas cuyo EPA o tipo de cultivo tiene
   * deleted_at (el CASCADE de la FK no aplica al borrado lógico).
   */
  private consultaVigente(manager?: unknown) {
    return this.r(manager)
      .createQueryBuilder('vinculo')
      .innerJoin('epas', 'epa', 'epa.id = vinculo."epaId" AND epa.deleted_at IS NULL')
      .innerJoin(
        'tipos_cultivos_wiki',
        'tipo',
        'tipo.id = vinculo."tipoCultivoWikiId" AND tipo.deleted_at IS NULL',
      );
  }

  async eliminar(clave: { epaId: number; tipoCultivoWikiId: number }, manager?: unknown): Promise<boolean> {
    const r = await this.r(manager).delete({ epaId: clave.epaId, tipoCultivoWikiId: clave.tipoCultivoWikiId });
    return (r.affected ?? 0) > 0;
  }

  /**
   * Borrado físico de los vínculos de una EPA. El soft-delete del padre no
   * dispara el ON DELETE CASCADE de la FK, por eso al eliminar una EPA
   * (lógicamente) se retiran aquí sus relaciones en la misma transacción.
   */
  async eliminarPorEpa(epaId: number, manager?: unknown): Promise<number> {
    const r = await this.r(manager).delete({ epaId });
    return r.affected ?? 0;
  }

  /** Igual que eliminarPorEpa, pero para un tipo de cultivo de la wiki. */
  async eliminarPorTipoCultivo(tipoCultivoWikiId: number, manager?: unknown): Promise<number> {
    const r = await this.r(manager).delete({ tipoCultivoWikiId });
    return r.affected ?? 0;
  }
}
