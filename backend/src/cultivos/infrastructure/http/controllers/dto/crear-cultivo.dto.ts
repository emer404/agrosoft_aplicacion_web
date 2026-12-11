import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ESTADOS_CULTIVO } from '../../../../domain/entities/cultivo.entity';

/** Mismos campos que el formulario "Nuevo cultivo" de la app de escritorio. */
export class CrearCultivoDto {
  @IsString()
  @IsNotEmpty()
  nombreCultivo: string;

  @IsString()
  @IsNotEmpty()
  tipoCultivo: string;

  @IsOptional()
  @IsString()
  variedad?: string;

  @IsInt()
  loteId: number;

  @IsOptional()
  @IsInt()
  subloteId?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  areaSembrada?: number;

  @IsOptional()
  @IsDateString()
  fechaSiembra?: string;

  /** Fecha estimada de cosecha. */
  @IsOptional()
  @IsDateString()
  fechaFinalizacion?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cantidadSembrada?: number;

  @IsOptional()
  @IsString()
  responsable?: string;

  @IsOptional()
  @IsIn(ESTADOS_CULTIVO)
  estado?: string;

  /** Observaciones. */
  @IsOptional()
  @IsString()
  descripcion?: string;

  @IsOptional()
  @IsString()
  imgCultivo?: string;

  @IsOptional()
  @IsNumber()
  costoTotal?: number;
}
