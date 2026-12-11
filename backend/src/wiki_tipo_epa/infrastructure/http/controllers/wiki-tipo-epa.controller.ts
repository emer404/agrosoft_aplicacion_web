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
import { CrearWikiTipoEpaUseCase } from '../../../application/use-cases/crear-wiki-tipo-epa.use-case';
import { ListarWikiTipoEpaUseCase } from '../../../application/use-cases/listar-wiki-tipo-epa.use-case';
import { ObtenerWikiTipoEpaUseCase } from '../../../application/use-cases/obtener-wiki-tipo-epa.use-case';
import { ActualizarWikiTipoEpaUseCase } from '../../../application/use-cases/actualizar-wiki-tipo-epa.use-case';
import { EliminarWikiTipoEpaUseCase } from '../../../application/use-cases/eliminar-wiki-tipo-epa.use-case';
import { CrearWikiTipoEpaDto } from './dto/crear-wiki-tipo-epa.dto';
import { ActualizarWikiTipoEpaDto } from './dto/actualizar-wiki-tipo-epa.dto';

/**
 * Adaptador HTTP de wiki_tipo_epa.
 * GET /wiki-tipos-epa acepta filtros: (ninguno), limite, pagina.
 */
@Controller('wiki-tipos-epa')
export class WikiTipoEpaController {
  constructor(
    private readonly crearUseCase: CrearWikiTipoEpaUseCase,
    private readonly listarUseCase: ListarWikiTipoEpaUseCase,
    private readonly obtenerUseCase: ObtenerWikiTipoEpaUseCase,
    private readonly actualizarUseCase: ActualizarWikiTipoEpaUseCase,
    private readonly eliminarUseCase: EliminarWikiTipoEpaUseCase,
  ) {}

  @Roles('ADMIN')
  @Post()
  crear(@Body() dto: CrearWikiTipoEpaDto) {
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
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarWikiTipoEpaDto) {
    return this.actualizarUseCase.execute(id, dto as never);
  }

  /** Igual a PATCH; se mantiene por compatibilidad con los clientes existentes. */
  @Roles('ADMIN')
  @Put(':id')
  reemplazar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarWikiTipoEpaDto) {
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
