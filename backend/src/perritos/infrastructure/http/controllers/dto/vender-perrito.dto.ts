import {
  IsEmail,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import { METODOS_PAGO_PERRITO } from '../../../../domain/entities/venta-perrito.entity';

export class VenderPerritoDto {
  @IsInt()
  @Min(1)
  perritoId: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  compradorNombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  compradorDocumento: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  compradorTelefono?: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(120)
  compradorCorreo?: string;

  /** Opcional: por defecto, el precio publicado del perrito. */
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9_999_999_999)
  precioVenta?: number;

  @IsIn(METODOS_PAGO_PERRITO)
  metodoPago: (typeof METODOS_PAGO_PERRITO)[number];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  observaciones?: string;
}
