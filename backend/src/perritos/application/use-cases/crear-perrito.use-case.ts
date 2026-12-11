import { Inject, Injectable } from '@nestjs/common';

import { Perrito } from '../../domain/entities/perrito.entity';
import {
  PERRITO_REPOSITORY,
  type PerritoRepositoryPort,
} from '../../domain/ports/perrito.repository.port';

@Injectable()
export class CrearPerritoUseCase {
  constructor(
    @Inject(PERRITO_REPOSITORY)
    private readonly repository: PerritoRepositoryPort,
  ) {}

  ejecutar(perrito: Perrito): Promise<Perrito> {
    Perrito.validarFechaNacimiento(perrito.fechaNacimiento);
    return this.repository.crear(perrito);
  }
}
