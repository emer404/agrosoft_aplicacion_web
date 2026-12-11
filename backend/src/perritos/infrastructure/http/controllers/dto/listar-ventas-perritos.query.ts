import { IsIn, IsOptional, Matches } from 'class-validator';

import { ESTADOS_VENTA_PERRITO } from '../../../../domain/entities/venta-perrito.entity';

export class ListarVentasPerritosQuery {
  @IsOptional()
  @IsIn(ESTADOS_VENTA_PERRITO)
  estado?: (typeof ESTADOS_VENTA_PERRITO)[number];

  /** Llega como texto en la URL. */
  @IsOptional()
  @Matches(/^[1-9]\d{0,9}$/, {
    message: 'perritoId debe ser un entero positivo',
  })
  perritoId?: string;
}
