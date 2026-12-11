import { Inject, Injectable } from '@nestjs/common';
import {
  SUBLOTE_REPOSITORY,
  type SubloteRepositoryPort,
} from '../../domain/ports/sublote.repository.port';

@Injectable()
export class EliminarSubloteUseCase {
  constructor(
    @Inject(SUBLOTE_REPOSITORY)
    private readonly repository: SubloteRepositoryPort,
  ) {}

  ejecutar(id: number): Promise<void> {
    return this.repository.eliminar(id);
  }
}
