import { Inject, Injectable } from '@nestjs/common';

import { NoEncontradoError } from '../../../shared/domain/errors/domain.error';
import type { VentaPerrito } from '../../domain/entities/venta-perrito.entity';
import {
  VENTA_PERRITO_REPOSITORY,
  type VentaPerritoRepositoryPort,
} from '../../domain/ports/venta-perrito.repository.port';

@Injectable()
export class ObtenerVentaPerritoUseCase {
  constructor(
    @Inject(VENTA_PERRITO_REPOSITORY)
    private readonly repository: VentaPerritoRepositoryPort,
  ) {}

  async ejecutar(id: number): Promise<VentaPerrito> {
    const venta = await this.repository.obtenerPorId(id);
    if (!venta) throw new NoEncontradoError('Venta de perrito', id);
    return venta;
  }
}
