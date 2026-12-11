import { Inject, Injectable } from '@nestjs/common';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { EpaTipoCultivoWikiRepository } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/epa-tipo-cultivo-wiki-repository.port';

@Injectable()
export class EliminarEpaTipoCultivoWikiUseCase {
  constructor(
    @Inject(EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: EpaTipoCultivoWikiRepository,
  ) {}

  /** Borrado físico (la tabla no tiene deleted_at). */
  async execute(clave: { epaId: number; tipoCultivoWikiId: number }): Promise<{ eliminado: true }> {
    const ok = await this.repositorio.eliminar(clave);
    if (!ok) {
      throw new NoEncontradoError('EpaTipoCultivoWiki', JSON.stringify(clave));
    }
    return { eliminado: true };
  }
}
