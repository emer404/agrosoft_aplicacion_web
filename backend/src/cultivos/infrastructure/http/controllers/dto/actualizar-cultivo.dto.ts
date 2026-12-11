import { PartialType } from '@nestjs/mapped-types';
import { CrearCultivoDto } from './crear-cultivo.dto';

export class ActualizarCultivoDto extends PartialType(CrearCultivoDto) {}
