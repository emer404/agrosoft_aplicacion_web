import { Inject, Injectable } from '@nestjs/common';

import type { VentaPerrito } from '../../domain/entities/venta-perrito.entity';
import {
  VENTA_PERRITO_REPOSITORY,
  type VentaPerritoRepositoryPort,
} from '../../domain/ports/venta-perrito.repository.port';

@Injectable()
export class AnularVentaPerritoUseCase {
  constructor(
    @Inject(VENTA_PERRITO_REPOSITORY)
    private readonly repository: VentaPerritoRepositoryPort,
  ) {}

  /** Anula la venta y devuelve el perrito a "Disponible". */
  ejecutar(
    ventaId: number,
    motivo: string,
    usuarioId: number,
  ): Promise<VentaPerrito> {
    return this.repository.anularVenta(ventaId, (venta) =>
      venta.anular(motivo, usuarioId),
    );
  }
}
