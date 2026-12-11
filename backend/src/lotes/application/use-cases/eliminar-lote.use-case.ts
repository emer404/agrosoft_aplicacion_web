import { Inject, Injectable } from '@nestjs/common';
import {
  LOTE_REPOSITORY,
  type LoteRepositoryPort,
} from '../../domain/ports/lote.repository.port';

@Injectable()
export class EliminarLoteUseCase {
  constructor(
    @Inject(LOTE_REPOSITORY) private readonly repository: LoteRepositoryPort,
  ) {}

  ejecutar(id: number): Promise<void> {
    return this.repository.eliminar(id);
  }
}
