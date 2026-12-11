import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

import {
  ESTADOS_PERRITO,
  SEXOS_PERRITO,
} from '../../../../domain/entities/perrito.entity';

export class ListarPerritosQuery {
  @IsOptional()
  @IsIn(ESTADOS_PERRITO)
  estado?: (typeof ESTADOS_PERRITO)[number];

  @IsOptional()
  @IsIn(SEXOS_PERRITO)
  sexo?: (typeof SEXOS_PERRITO)[number];

  @IsOptional()
  @IsString()
  @MaxLength(80)
  raza?: string;
}
