import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { Roles } from '../../../../shared/auth/roles.decorator';
import { CrearTipoCultivoWikiUseCase } from '../../../application/use-cases/crear-tipo-cultivo-wiki.use-case';
import { ListarTipoCultivoWikiUseCase } from '../../../application/use-cases/listar-tipo-cultivo-wiki.use-case';
import { ObtenerTipoCultivoWikiUseCase } from '../../../application/use-cases/obtener-tipo-cultivo-wiki.use-case';
import { ActualizarTipoCultivoWikiUseCase } from '../../../application/use-cases/actualizar-tipo-cultivo-wiki.use-case';
import { EliminarTipoCultivoWikiUseCase } from '../../../application/use-cases/eliminar-tipo-cultivo-wiki.use-case';
import { CrearTipoCultivoWikiDto } from './dto/crear-tipo-cultivo-wiki.dto';
import { ActualizarTipoCultivoWikiDto } from './dto/actualizar-tipo-cultivo-wiki.dto';

/**
 * Adaptador HTTP de tipos_cultivos_wiki.
 * GET /tipos-cultivos-wiki acepta filtros: (ninguno), limite, pagina.
 */
@Controller('tipos-cultivos-wiki')
export class TipoCultivoWikiController {
  constructor(
    private readonly crearUseCase: CrearTipoCultivoWikiUseCase,
    private readonly listarUseCase: ListarTipoCultivoWikiUseCase,
    private readonly obtenerUseCase: ObtenerTipoCultivoWikiUseCase,
    private readonly actualizarUseCase: ActualizarTipoCultivoWikiUseCase,
    private readonly eliminarUseCase: EliminarTipoCultivoWikiUseCase,
  ) {}

  @Roles('ADMIN')
  @Post()
  crear(@Body() dto: CrearTipoCultivoWikiDto) {
    return this.crearUseCase.execute(dto as never);
  }

  @Get()
  listar(@Query() query: Record<string, unknown>) {
    return this.listarUseCase.execute(query);
  }

  @Get(':id')
  obtener(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.obtenerUseCase.execute(id);
  }

  @Roles('ADMIN')
  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarTipoCultivoWikiDto) {
    return this.actualizarUseCase.execute(id, dto as never);
  }

  /** Igual a PATCH; se mantiene por compatibilidad con los clientes existentes. */
  @Roles('ADMIN')
  @Put(':id')
  reemplazar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarTipoCultivoWikiDto) {
    return this.actualizarUseCase.execute(id, dto as never);
  }

  @Roles('ADMIN')
  @Delete(':id')
  eliminar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.eliminarUseCase.execute(id);
  }
}
