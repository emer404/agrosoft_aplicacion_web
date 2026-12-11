import { Inject, Injectable } from '@nestjs/common';

import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import { Perrito } from '../../domain/entities/perrito.entity';
import {
  PERRITO_REPOSITORY,
  type PerritoRepositoryPort,
} from '../../domain/ports/perrito.repository.port';

@Injectable()
export class ActualizarPerritoUseCase {
  constructor(
    @Inject(PERRITO_REPOSITORY)
    private readonly repository: PerritoRepositoryPort,
  ) {}

  async ejecutar(id: number, cambios: Partial<Perrito>): Promise<Perrito> {
    const actual = await this.repository.obtenerPorId(id);
    if (!actual) throw new NoEncontradoError('Perrito', id);

    actual.validarCambioEstado(cambios.estado);
    if (cambios.fechaNacimiento)
      Perrito.validarFechaNacimiento(cambios.fechaNacimiento);

    return this.repository.actualizar(id, cambios);
  }
}
