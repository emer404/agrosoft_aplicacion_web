import { PartialType } from '@nestjs/mapped-types';

import { CrearPerritoDto } from './crear-perrito.dto';

export class ActualizarPerritoDto extends PartialType(CrearPerritoDto) {}
