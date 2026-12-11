import { Inject, Injectable } from '@nestjs/common';

import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { Perrito } from '../../domain/entities/perrito.entity';
import {
  PERRITO_REPOSITORY,
  type PerritoRepositoryPort,
} from '../../domain/ports/perrito.repository.port';

@Injectable()
export class ObtenerPerritoUseCase {
  constructor(
    @Inject(PERRITO_REPOSITORY)
    private readonly repository: PerritoRepositoryPort,
  ) {}

  async ejecutar(id: number): Promise<Perrito> {
    const perrito = await this.repository.obtenerPorId(id);
    if (!perrito) throw new NoEncontradoError('Perrito', id);
    return perrito;
  }
}
