import { Inject, Injectable } from '@nestjs/common';
import { WikiTipoEpa } from '../../domain/entities/wiki-tipo-epa.entity';
import type { FiltrosWikiTipoEpa } from '../../domain/ports/wiki-tipo-epa-repository.port';
import type { WikiTipoEpaRepository } from '../../domain/ports/wiki-tipo-epa-repository.port';
import { WIKI_TIPO_EPA_REPOSITORY } from '../../domain/ports/wiki-tipo-epa-repository.port';

@Injectable()
export class ListarWikiTipoEpaUseCase {
  constructor(
    @Inject(WIKI_TIPO_EPA_REPOSITORY)
    private readonly repositorio: WikiTipoEpaRepository,
  ) {}

  execute(filtros?: FiltrosWikiTipoEpa): Promise<WikiTipoEpa[]> {
    return this.repositorio.listar(filtros);
  }
}
