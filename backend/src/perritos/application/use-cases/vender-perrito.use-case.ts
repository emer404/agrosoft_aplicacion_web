import { Inject, Injectable } from '@nestjs/common';

import {
  VentaPerrito,
  type CompradorPerrito,
  type MetodoPagoPerrito,
} from '../../domain/entities/venta-perrito.entity';
import {
  VENTA_PERRITO_REPOSITORY,
  type VentaPerritoRepositoryPort,
} from '../../domain/ports/venta-perrito.repository.port';

export interface DatosVentaPerrito {
  perritoId: number;
  comprador: CompradorPerrito;
  /** Si no se envía, se usa el precio publicado del perrito. */
  precioVenta?: number;
  metodoPago: MetodoPagoPerrito;
  observaciones?: string;
}

@Injectable()
export class VenderPerritoUseCase {
  constructor(
    @Inject(VENTA_PERRITO_REPOSITORY)
    private readonly repository: VentaPerritoRepositoryPort,
  ) {}

  ejecutar(datos: DatosVentaPerrito, usuarioId: number): Promise<VentaPerrito> {
    return this.repository.registrarVenta(datos.perritoId, (perrito) => {
      perrito.validarParaVenta();
      return new VentaPerrito({
        perritoId: perrito.id,
        comprador: datos.comprador,
        precioVenta: datos.precioVenta ?? perrito.precio,
        metodoPago: datos.metodoPago,
        observaciones: datos.observaciones ?? null,
        usuarioId,
        estado: 'Completada',
      });
    });
  }
}
