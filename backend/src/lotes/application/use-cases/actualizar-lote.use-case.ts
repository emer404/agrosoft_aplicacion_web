import { Inject, Injectable } from '@nestjs/common';
import { Lote } from '../../domain/entities/lote.entity';
import {
  LOTE_REPOSITORY,
  type LoteRepositoryPort,
} from '../../domain/ports/lote.repository.port';

@Injectable()
export class ActualizarLoteUseCase {
  constructor(
    @Inject(LOTE_REPOSITORY) private readonly repository: LoteRepositoryPort,
  ) {}

  ejecutar(lote: Lote): Promise<Lote> {
    return this.repository.actualizar(lote);
  }
}
