import { Inject, Injectable } from '@nestjs/common';
import { omitir } from '../../../shared/application/omitir';
import { Epa } from '../../domain/entities/epa.entity';
import type { EpaProps } from '../../domain/entities/epa.entity';
import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { EpaRepository } from '../../domain/ports/epa-repository.port';
import { EPAS_REPOSITORY } from '../../domain/ports/epa-repository.port';

@Injectable()
export class ActualizarEpaUseCase {
  constructor(
    @Inject(EPAS_REPOSITORY)
    private readonly repositorio: EpaRepository,
  ) {}

  async execute(id: number, cambios: Partial<EpaProps>): Promise<Epa> {
    const actual = await this.repositorio.buscar(id);
    if (!actual) {
      throw new NoEncontradoError('Epa', id);
    }
    const limpios = omitir(cambios, ['id','createdAt','updatedAt','deletedAt','creadoPorUsuarioId']);
    return this.repositorio.actualizar(actual.actualizar(limpios));
  }
}
