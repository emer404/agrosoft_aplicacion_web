import { Inject, Injectable } from '@nestjs/common';
import { Epa } from '../../domain/entities/epa.entity';
import type { FiltrosEpa } from '../../domain/ports/epa-repository.port';
import type { EpaRepository } from '../../domain/ports/epa-repository.port';
import { EPAS_REPOSITORY } from '../../domain/ports/epa-repository.port';

@Injectable()
export class ListarEpaUseCase {
  constructor(
    @Inject(EPAS_REPOSITORY)
    private readonly repositorio: EpaRepository,
  ) {}

  execute(filtros?: FiltrosEpa): Promise<Epa[]> {
    return this.repositorio.listar(filtros);
  }
}
