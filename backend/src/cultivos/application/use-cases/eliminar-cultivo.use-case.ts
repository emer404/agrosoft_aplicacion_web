import { Inject, Injectable } from '@nestjs/common';
import {
  CULTIVO_REPOSITORY,
  type CultivoRepositoryPort,
} from '../../domain/ports/cultivo.repository.port';

@Injectable()
export class EliminarCultivoUseCase {
  constructor(
    @Inject(CULTIVO_REPOSITORY)
    private readonly repository: CultivoRepositoryPort,
  ) {}

  ejecutar(id: number): Promise<void> {
    return this.repository.eliminar(id);
  }
}
