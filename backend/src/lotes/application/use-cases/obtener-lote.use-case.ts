import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Lote } from '../../domain/entities/lote.entity';
import {
  LOTE_REPOSITORY,
  type LoteRepositoryPort,
} from '../../domain/ports/lote.repository.port';

@Injectable()
export class ObtenerLoteUseCase {
  constructor(
    @Inject(LOTE_REPOSITORY) private readonly repository: LoteRepositoryPort,
  ) {}

  async ejecutar(id: number): Promise<Lote> {
    const lote = await this.repository.obtenerPorId(id);
    if (!lote) throw new NotFoundException(`No existe el lote ${id}`);
    return lote;
  }
}
