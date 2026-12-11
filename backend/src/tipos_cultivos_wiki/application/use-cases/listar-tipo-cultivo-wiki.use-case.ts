import { Inject, Injectable } from '@nestjs/common';
import { TipoCultivoWiki } from '../../domain/entities/tipo-cultivo-wiki.entity';
import type { FiltrosTipoCultivoWiki } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import type { TipoCultivoWikiRepository } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/tipo-cultivo-wiki-repository.port';

@Injectable()
export class ListarTipoCultivoWikiUseCase {
  constructor(
    @Inject(TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: TipoCultivoWikiRepository,
  ) {}

  execute(filtros?: FiltrosTipoCultivoWiki): Promise<TipoCultivoWiki[]> {
    return this.repositorio.listar(filtros);
  }
}
