import { IsNumber, IsNotEmpty, IsPositive } from 'class-validator';

export class CreateActividadInsumoReservaDto {
  @IsNumber()
  @IsNotEmpty()
  actividadId: number;

  @IsNumber()
  @IsNotEmpty()
  insumoId: number;

  @IsNumber()
  @IsPositive()
  cantidadReservada: number;
}
