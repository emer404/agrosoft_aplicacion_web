import { PartialType } from '@nestjs/mapped-types';
import { CrearEpaDto } from './crear-epa.dto';

/** Cuerpo de PATCH/PUT /epas/:id (todos los campos opcionales). */
export class ActualizarEpaDto extends PartialType(CrearEpaDto) {}
