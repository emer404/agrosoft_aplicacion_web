import { IsArray, IsDateString, IsInt, IsNumber, IsOptional, IsString, MaxLength } from 'class-validator';

/** Cuerpo de POST /epas. */
export class CrearEpaDto {
  @IsString()
  @MaxLength(150)
  nombre!: string;

  @IsString()
  @MaxLength(20)
  tipoEpa!: string;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  nombreCientifico?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(150)
  agenteCausal?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  severidad?: string;

  @IsOptional()
  @IsNumber()
  incidencia?: number;

  @IsOptional()
  @IsDateString()
  ultimaDeteccion?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  cultivosAfectados?: string[] | null;

  @IsOptional()
  @IsString()
  descripcion?: string | null;

  @IsOptional()
  @IsString()
  sintomas?: string | null;

  @IsOptional()
  @IsString()
  manejoYControl?: string | null;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  mesesProbables?: number[] | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  temporadas?: string[] | null;

  @IsOptional()
  @IsString()
  notasEstacionalidad?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fotosSintomas?: string[] | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fotosGenerales?: string[] | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[] | null;
}
