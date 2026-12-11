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

import { ESTADOS_SUBLOTE } from '../../../../domain/entities/sublote.entity';

/** Mismos campos que el formulario "Agregar sublote" de la app de escritorio. */
export class CrearSubloteDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsInt()
  loteId: number;

  @IsNumber()
  @Min(0)
  areaHa: number;

  @IsOptional()
  @IsDateString()
  fechaSiembra?: string;

  @IsOptional()
  @IsString()
  responsable?: string;

  @IsOptional()
  @IsIn(ESTADOS_SUBLOTE)
  estado?: string;

  // ---- Opcionales (mapa) ----
  @IsOptional()
  @IsNumber()
  areaM2?: number;

  @IsOptional()
  @IsString()
  geom?: string;

  @IsOptional()
  @IsString()
  centroide?: string;

  @IsOptional()
  @IsString()
  descripcion?: string;
}
