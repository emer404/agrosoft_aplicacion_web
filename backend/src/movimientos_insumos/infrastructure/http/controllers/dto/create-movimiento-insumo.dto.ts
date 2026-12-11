import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  MaxLength,
} from 'class-validator';

export type TipoMovimientoInsumo = 'entrada' | 'salida';

/**
 * Registro de un movimiento de inventario.
 *
 * El cliente solo envía el insumo, el tipo y la cantidad. Los costos y el
 * valor de inventario resultante los calcula el servidor a partir del costo
 * actual del insumo, para que no puedan falsificarse desde la interfaz.
 */
export class CreateMovimientoInsumoDto {
  @IsNumber()
  @IsNotEmpty()
  insumoId: number;

  @IsIn(['entrada', 'salida'])
  tipo: TipoMovimientoInsumo;

  @IsNumber()
  @IsPositive()
  cantidadUso: number;

  @IsString()
  @IsOptional()
  @MaxLength(500)
  descripcion?: string;

  @IsNumber()
  @IsOptional()
  @IsPositive()
  actividadId?: number;

  @IsNumber()
  @IsOptional()
  @IsPositive()
  almacenOrigenId?: number;

  @IsNumber()
  @IsOptional()
  @IsPositive()
  almacenDestinoId?: number;
}
