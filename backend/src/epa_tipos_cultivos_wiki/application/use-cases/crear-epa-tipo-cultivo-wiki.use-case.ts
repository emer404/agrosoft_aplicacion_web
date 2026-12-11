import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { NoEncontradoError, ReglaNegocioError } from '../../../shared/domain/errors/domain.error';
import type { EpaRepository } from '../../../epas/domain/ports/epa-repository.port';
import { EPAS_REPOSITORY } from '../../../epas/domain/ports/epa-repository.port';
import type { TipoCultivoWikiRepository } from '../../../tipos_cultivos_wiki/domain/ports/tipo-cultivo-wiki-repository.port';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../../tipos_cultivos_wiki/domain/ports/tipo-cultivo-wiki-repository.port';
import { EpaTipoCultivoWiki } from '../../domain/entities/epa-tipo-cultivo-wiki.entity';
import type { EpaTipoCultivoWikiProps } from '../../domain/entities/epa-tipo-cultivo-wiki.entity';
import type { EpaTipoCultivoWikiRepository } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';

@Injectable()
export class CrearEpaTipoCultivoWikiUseCase {
  constructor(
    @Inject(EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: EpaTipoCultivoWikiRepository,
    @Inject(EPAS_REPOSITORY)
    private readonly epasRepo: EpaRepository,
    @Inject(TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly tiposRepo: TipoCultivoWikiRepository,
  ) {}

  async execute(datos: EpaTipoCultivoWikiProps): Promise<EpaTipoCultivoWiki> {
    const entidad = EpaTipoCultivoWiki.crear(omitir(datos, ['id','createdAt','updatedAt','deletedAt']));
    const { epaId, tipoCultivoWikiId } = entidad.datos;

    // La FK solo valida existencia física: un padre borrado lógicamente
    // (deleted_at) seguiría aceptando vínculos. Se exige que ambos
    // padres estén vigentes; buscar() de TypeORM ya excluye soft-deleted.
    const epa = await this.epasRepo.buscar(epaId);
    if (!epa) {
      throw new NoEncontradoError('Epa', epaId);
    }
    if (epa.datos.deletedAt) {
      throw new ReglaNegocioError(`La EPA ${epaId} está eliminada y no puede vincularse`);
    }

    const tipo = await this.tiposRepo.buscar(tipoCultivoWikiId);
    if (!tipo) {
      throw new NoEncontradoError('TipoCultivoWiki', tipoCultivoWikiId);
    }
    if (tipo.datos.deletedAt) {
      throw new ReglaNegocioError(`El tipo de cultivo ${tipoCultivoWikiId} está eliminado y no puede vincularse`);
    }

    return this.repositorio.crear(entidad);
  }
}
