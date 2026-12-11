import { Inject, Injectable } from '@nestjs/common';
import { Sublote } from '../../domain/entities/sublote.entity';
import {
  SUBLOTE_REPOSITORY,
  type SubloteRepositoryPort,
} from '../../domain/ports/sublote.repository.port';

@Injectable()
export class ActualizarSubloteUseCase {
  constructor(
    @Inject(SUBLOTE_REPOSITORY)
    private readonly repository: SubloteRepositoryPort,
  ) {}

  ejecutar(sublote: Sublote): Promise<Sublote> {
    return this.repository.actualizar(sublote);
  }
}
