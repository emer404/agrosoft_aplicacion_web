import { PartialType } from '@nestjs/mapped-types';
import { CrearTipoCultivoWikiDto } from './crear-tipo-cultivo-wiki.dto';

/** Cuerpo de PATCH/PUT /tipos-cultivos-wiki/:id (todos los campos opcionales). */
export class ActualizarTipoCultivoWikiDto extends PartialType(CrearTipoCultivoWikiDto) {}
