import { Inject, Injectable } from '@nestjs/common';
import { TipoCultivoWiki } from '../../domain/entities/tipo-cultivo-wiki.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { TipoCultivoWikiRepository } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/tipo-cultivo-wiki-repository.port';

@Injectable()
export class ObtenerTipoCultivoWikiUseCase {
  constructor(
    @Inject(TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: TipoCultivoWikiRepository,
  ) {}

  async execute(clave: number): Promise<TipoCultivoWiki> {
    const entidad = await this.repositorio.buscar(clave);
    if (!entidad) {
      throw new NoEncontradoError('TipoCultivoWiki', clave);
    }
    return entidad;
  }
}
