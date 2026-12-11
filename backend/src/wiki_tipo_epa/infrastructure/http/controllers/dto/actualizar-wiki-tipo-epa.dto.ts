import { PartialType } from '@nestjs/mapped-types';
import { CrearWikiTipoEpaDto } from './crear-wiki-tipo-epa.dto';

/** Cuerpo de PATCH/PUT /wiki-tipos-epa/:id (todos los campos opcionales). */
export class ActualizarWikiTipoEpaDto extends PartialType(CrearWikiTipoEpaDto) {}
