import { Inject, Injectable } from '@nestjs/common';
import { EpaTipoCultivoWiki } from '../../domain/entities/epa-tipo-cultivo-wiki.entity';
import type { FiltrosEpaTipoCultivoWiki } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';
import type { EpaTipoCultivoWikiRepository } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';

@Injectable()
export class ListarEpaTipoCultivoWikiUseCase {
  constructor(
    @Inject(EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: EpaTipoCultivoWikiRepository,
  ) {}

  execute(filtros?: FiltrosEpaTipoCultivoWiki): Promise<EpaTipoCultivoWiki[]> {
    return this.repositorio.listar(filtros);
  }
}
