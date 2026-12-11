import {
  IsBoolean,
  IsIn,
  IsISO8601,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

import {
  ESTADOS_PERRITO_EDITABLES,
  SEXOS_PERRITO,
} from '../../../../domain/entities/perrito.entity';

export class CrearPerritoDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nombre: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  raza: string;

  @IsIn(SEXOS_PERRITO)
  sexo: (typeof SEXOS_PERRITO)[number];

  /** YYYY-MM-DD */
  @IsISO8601({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'fechaNacimiento debe tener el formato YYYY-MM-DD',
  })
  fechaNacimiento: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  color?: string;

  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  @Max(150)
  pesoKg?: number;

  @IsOptional()
  @IsBoolean()
  vacunado?: boolean;

  @IsOptional()
  @IsBoolean()
  desparasitado?: boolean;

  /** Microchip ISO 11784/11785: 15 dígitos. */
  @IsOptional()
  @Matches(/^\d{15}$/, { message: 'microchip debe tener 15 dígitos' })
  microchip?: string;

  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(9_999_999_999)
  precio: number;

  /** "Vendido" no se acepta: solo lo asigna una venta. */
  @IsOptional()
  @IsIn(ESTADOS_PERRITO_EDITABLES)
  estado?: (typeof ESTADOS_PERRITO_EDITABLES)[number];

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  descripcion?: string;
}
