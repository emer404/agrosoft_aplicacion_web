import { IsInt, IsOptional } from 'class-validator';

/** Cuerpo de POST /epas-tipos-cultivo. */
export class CrearEpaTipoCultivoWikiDto {
  @IsInt()
  epaId!: number;

  @IsInt()
  tipoCultivoWikiId!: number;
}
