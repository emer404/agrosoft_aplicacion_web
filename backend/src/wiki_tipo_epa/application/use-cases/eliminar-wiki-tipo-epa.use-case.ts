import { Inject, Injectable } from '@nestjs/common';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { WikiTipoEpaRepository } from '../../domain/ports/wiki-tipo-epa-repository.port';
import { WIKI_TIPO_EPA_REPOSITORY } from '../../domain/ports/wiki-tipo-epa-repository.port';

@Injectable()
export class EliminarWikiTipoEpaUseCase {
  constructor(
    @Inject(WIKI_TIPO_EPA_REPOSITORY)
    private readonly repositorio: WikiTipoEpaRepository,
  ) {}

  /** Borrado lógico (llena deleted_at): se conserva la trazabilidad. */
  async execute(clave: number): Promise<{ eliminado: true }> {
    const ok = await this.repositorio.eliminar(clave);
    if (!ok) {
      throw new NoEncontradoError('WikiTipoEpa', clave);
    }
    return { eliminado: true };
  }
}
