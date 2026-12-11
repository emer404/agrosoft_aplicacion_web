import { Inject, Injectable } from '@nestjs/common';
import { Epa } from '../../domain/entities/epa.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { EpaRepository } from '../../domain/ports/epa-repository.port';
import { EPAS_REPOSITORY } from '../../domain/ports/epa-repository.port';

@Injectable()
export class ObtenerEpaUseCase {
  constructor(
    @Inject(EPAS_REPOSITORY)
    private readonly repositorio: EpaRepository,
  ) {}

  async execute(clave: number): Promise<Epa> {
    const entidad = await this.repositorio.buscar(clave);
    if (!entidad) {
      throw new NoEncontradoError('Epa', clave);
    }
    return entidad;
  }
}
