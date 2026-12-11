import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { Cultivo } from '../../domain/entities/cultivo.entity';
import {
  CULTIVO_REPOSITORY,
  type CultivoRepositoryPort,
} from '../../domain/ports/cultivo.repository.port';

@Injectable()
export class ObtenerCultivoUseCase {
  constructor(
    @Inject(CULTIVO_REPOSITORY)
    private readonly repository: CultivoRepositoryPort,
  ) {}

  async ejecutar(id: number): Promise<Cultivo> {
    const cultivo = await this.repository.obtenerPorId(id);
    if (!cultivo) throw new NotFoundException(`No existe el cultivo ${id}`);
    return cultivo;
  }
}
