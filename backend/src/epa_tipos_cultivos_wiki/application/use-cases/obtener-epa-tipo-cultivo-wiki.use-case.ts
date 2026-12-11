import { Inject, Injectable } from '@nestjs/common';
import { EpaTipoCultivoWiki } from '../../domain/entities/epa-tipo-cultivo-wiki.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { EpaTipoCultivoWikiRepository } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';

@Injectable()
export class ObtenerEpaTipoCultivoWikiUseCase {
  constructor(
    @Inject(EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: EpaTipoCultivoWikiRepository,
  ) {}

  async execute(clave: { epaId: number; tipoCultivoWikiId: number }): Promise<EpaTipoCultivoWiki> {
    const entidad = await this.repositorio.buscar(clave);
    if (!entidad) {
      throw new NoEncontradoError('EpaTipoCultivoWiki', JSON.stringify(clave));
    }
    return entidad;
  }
}
