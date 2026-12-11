import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { Epa } from '../../domain/entities/epa.entity';
import type { EpaProps } from '../../domain/entities/epa.entity';
import type { EpaRepository } from '../../domain/ports/epa-repository.port';
import { EPAS_REPOSITORY } from '../../domain/ports/epa-repository.port';

@Injectable()
export class CrearEpaUseCase {
  constructor(
    @Inject(EPAS_REPOSITORY)
    private readonly repositorio: EpaRepository,
  ) {}

  async execute(datos: Omit<EpaProps, 'id'>): Promise<Epa> {
    const entidad = Epa.crear(omitir(datos, ['id','createdAt','updatedAt','deletedAt']));
    return this.repositorio.crear(entidad);
  }
}
