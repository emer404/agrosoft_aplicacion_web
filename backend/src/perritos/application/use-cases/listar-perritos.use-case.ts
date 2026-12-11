import { Inject, Injectable } from '@nestjs/common';

import type { Perrito } from '../../domain/entities/perrito.entity';
import {
  PERRITO_REPOSITORY,
  type FiltrosPerritos,
  type PerritoRepositoryPort,
} from '../../domain/ports/perrito.repository.port';

@Injectable()
export class ListarPerritosUseCase {
  constructor(
    @Inject(PERRITO_REPOSITORY)
    private readonly repository: PerritoRepositoryPort,
  ) {}

  ejecutar(filtros: FiltrosPerritos = {}): Promise<Perrito[]> {
    return this.repository.listar(filtros);
  }
}
