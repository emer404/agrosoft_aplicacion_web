import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { WikiTipoEpa } from '../../domain/entities/wiki-tipo-epa.entity';
import type { WikiTipoEpaProps } from '../../domain/entities/wiki-tipo-epa.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { WikiTipoEpaRepository } from '../../domain/ports/wiki-tipo-epa-repository.port';
import { WIKI_TIPO_EPA_REPOSITORY } from '../../domain/ports/wiki-tipo-epa-repository.port';

@Injectable()
export class ActualizarWikiTipoEpaUseCase {
  constructor(
    @Inject(WIKI_TIPO_EPA_REPOSITORY)
    private readonly repositorio: WikiTipoEpaRepository,
  ) {}

  async execute(id: number, cambios: Partial<WikiTipoEpaProps>): Promise<WikiTipoEpa> {
    const actual = await this.repositorio.buscar(id);
    if (!actual) {
      throw new NoEncontradoError('WikiTipoEpa', id);
    }
    const limpios = omitir(cambios, ['id','createdAt','updatedAt','deletedAt']);
    return this.repositorio.actualizar(actual.actualizar(limpios));
  }
}
