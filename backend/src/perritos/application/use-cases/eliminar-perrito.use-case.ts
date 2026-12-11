import { Inject, Injectable } from '@nestjs/common';

import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import {
  PERRITO_REPOSITORY,
  type PerritoRepositoryPort,
} from '../../domain/ports/perrito.repository.port';

@Injectable()
export class EliminarPerritoUseCase {
  constructor(
    @Inject(PERRITO_REPOSITORY)
    private readonly repository: PerritoRepositoryPort,
  ) {}

  /** Borrado lógico (deleted_at). Los perritos vendidos no se eliminan. */
  async ejecutar(id: number): Promise<void> {
    const perrito = await this.repository.obtenerPorId(id);
    if (!perrito) throw new NoEncontradoError('Perrito', id);
    perrito.validarEliminacion();
    await this.repository.eliminar(id);
  }
}
