import { Inject, Injectable } from '@nestjs/common';
import { Sublote } from '../../domain/entities/sublote.entity';
import {
  SUBLOTE_REPOSITORY,
  type SubloteRepositoryPort,
} from '../../domain/ports/sublote.repository.port';

@Injectable()
export class ObtenerSublotesUseCase {
  constructor(
    @Inject(SUBLOTE_REPOSITORY)
    private readonly repository: SubloteRepositoryPort,
  ) {}

  ejecutar(): Promise<Sublote[]> {
    return this.repository.obtenerTodos();
  }
}
