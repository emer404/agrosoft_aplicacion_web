import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Cuerpo de POST /wiki-tipos-epa. */
export class CrearWikiTipoEpaDto {
  @IsString()
  @MaxLength(100)
  nombre!: string;

  @IsOptional()
  @IsString()
  descripcion?: string | null;

  @IsString()
  @MaxLength(20)
  tipoEpaEnum!: string;
}
