import { Inject, Injectable } from '@nestjs/common';
import { Cultivo } from '../../domain/entities/cultivo.entity';
import {
  CULTIVO_REPOSITORY,
  type CultivoRepositoryPort,
} from '../../domain/ports/cultivo.repository.port';

@Injectable()
export class ActualizarCultivoUseCase {
  constructor(
    @Inject(CULTIVO_REPOSITORY)
    private readonly repository: CultivoRepositoryPort,
  ) {}

  ejecutar(cultivo: Cultivo): Promise<Cultivo> {
    return this.repository.actualizar(cultivo);
  }
}
