import { IsOptional, IsString, MaxLength } from 'class-validator';

/** Cuerpo de POST /tipos-cultivos-wiki. */
export class CrearTipoCultivoWikiDto {
  @IsString()
  @MaxLength(100)
  nombre!: string;

  @IsOptional()
  @IsString()
  descripcion?: string | null;
}
