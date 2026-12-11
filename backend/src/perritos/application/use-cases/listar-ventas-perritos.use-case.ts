import { Inject, Injectable } from '@nestjs/common';

import type { VentaPerrito } from '../../domain/entities/venta-perrito.entity';
import {
  VENTA_PERRITO_REPOSITORY,
  type FiltrosVentasPerritos,
  type VentaPerritoRepositoryPort,
} from '../../domain/ports/venta-perrito.repository.port';

@Injectable()
export class ListarVentasPerritosUseCase {
  constructor(
    @Inject(VENTA_PERRITO_REPOSITORY)
    private readonly repository: VentaPerritoRepositoryPort,
  ) {}

  ejecutar(filtros: FiltrosVentasPerritos = {}): Promise<VentaPerrito[]> {
    return this.repository.listar(filtros);
  }
}
