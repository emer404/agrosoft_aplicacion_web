import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { WikiTipoEpa } from '../../domain/entities/wiki-tipo-epa.entity';
import type { WikiTipoEpaProps } from '../../domain/entities/wiki-tipo-epa.entity';
import type { WikiTipoEpaRepository } from '../../domain/ports/wiki-tipo-epa-repository.port';
import { WIKI_TIPO_EPA_REPOSITORY } from '../../domain/ports/wiki-tipo-epa-repository.port';

@Injectable()
export class CrearWikiTipoEpaUseCase {
  constructor(
    @Inject(WIKI_TIPO_EPA_REPOSITORY)
    private readonly repositorio: WikiTipoEpaRepository,
  ) {}

  async execute(datos: Omit<WikiTipoEpaProps, 'id'>): Promise<WikiTipoEpa> {
    const entidad = WikiTipoEpa.crear(omitir(datos, ['id','createdAt','updatedAt','deletedAt']));
    return this.repositorio.crear(entidad);
  }
}
