import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Sublote } from '../../domain/entities/sublote.entity';
import {
  SUBLOTE_REPOSITORY,
  type SubloteRepositoryPort,
} from '../../domain/ports/sublote.repository.port';

@Injectable()
export class ObtenerSubloteUseCase {
  constructor(
    @Inject(SUBLOTE_REPOSITORY)
    private readonly repository: SubloteRepositoryPort,
  ) {}

  async ejecutar(id: number): Promise<Sublote> {
    const sublote = await this.repository.obtenerPorId(id);
    if (!sublote) throw new NotFoundException(`No existe el sublote ${id}`);
    return sublote;
  }
}
