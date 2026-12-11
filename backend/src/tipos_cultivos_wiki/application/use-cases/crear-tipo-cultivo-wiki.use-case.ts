import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { TipoCultivoWiki } from '../../domain/entities/tipo-cultivo-wiki.entity';
import type { TipoCultivoWikiProps } from '../../domain/entities/tipo-cultivo-wiki.entity';
import type { TipoCultivoWikiRepository } from '../../domain/ports/tipo-cultivo-wiki-repository.port';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from '../../domain/ports/tipo-cultivo-wiki-repository.port';

@Injectable()
export class CrearTipoCultivoWikiUseCase {
  constructor(
    @Inject(TIPOS_CULTIVOS_WIKI_REPOSITORY)
    private readonly repositorio: TipoCultivoWikiRepository,
  ) {}

  async execute(datos: Omit<TipoCultivoWikiProps, 'id'>): Promise<TipoCultivoWiki> {
    const entidad = TipoCultivoWiki.crear(omitir(datos, ['id','createdAt','updatedAt','deletedAt']));
    return this.repositorio.crear(entidad);
  }
}
