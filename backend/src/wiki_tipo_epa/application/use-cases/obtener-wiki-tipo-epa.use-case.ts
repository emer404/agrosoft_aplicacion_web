import { Inject, Injectable } from '@nestjs/common';
import { WikiTipoEpa } from '../../domain/entities/wiki-tipo-epa.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { WikiTipoEpaRepository } from '../../domain/ports/wiki-tipo-epa-repository.port';
import { WIKI_TIPO_EPA_REPOSITORY } from '../../domain/ports/wiki-tipo-epa-repository.port';

@Injectable()
export class ObtenerWikiTipoEpaUseCase {
  constructor(
    @Inject(WIKI_TIPO_EPA_REPOSITORY)
    private readonly repositorio: WikiTipoEpaRepository,
  ) {}

  async execute(clave: number): Promise<WikiTipoEpa> {
    const entidad = await this.repositorio.buscar(clave);
    if (!entidad) {
      throw new NoEncontradoError('WikiTipoEpa', clave);
    }
    return entidad;
  }
}
