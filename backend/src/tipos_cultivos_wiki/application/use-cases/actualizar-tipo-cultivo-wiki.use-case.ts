import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { TipoCultivoWiki } from '../../domain/entities/tipo-cultivo-wiki.entity';
import type { TipoCultivoWikiProps } from '../../domain/entities/tipo-cultivo-wiki.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { TipoCultivoWikiRepository } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/tipo-cultivo-wiki-repository.port';

@Injectable()
export class ActualizarTipoCultivoWikiUseCase {
  constructor(
    @Inject(TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: TipoCultivoWikiRepository,
  ) {}

  async execute(id: number, cambios: Partial<TipoCultivoWikiProps>): Promise<TipoCultivoWiki> {
    const actual = await this.repositorio.buscar(id);
    if (!actual) {
      throw new NoEncontradoError('TipoCultivoWiki', id);
    }
    const limpios = omitir(cambios, ['id','createdAt','updatedAt','deletedAt']);
    return this.repositorio.actualizar(actual.actualizar(limpios));
  }
}
