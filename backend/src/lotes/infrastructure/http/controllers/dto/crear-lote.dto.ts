import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

import { ESTADOS_LOTE } from '../../../../domain/entities/lote.entity';

/** Mismos campos que el formulario "Agregar lote" de la app de escritorio. */
export class CrearLoteDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsOptional()
  @IsString()
  ubicacion?: string;

  @IsNumber()
  @Min(0)
  areaHa: number;

  @IsOptional()
  @IsString()
  responsable?: string;

  @IsOptional()
  @IsIn(ESTADOS_LOTE)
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
