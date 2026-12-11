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
import { CurrentUser } from '../../../../shared/auth/current-user.decorator';
import type { JwtPayload } from '../../../../shared/auth/jwt-payload';
import { CrearEpaUseCase } from '../../../application/use-cases/crear-epa.use-case';
import { ListarEpaUseCase } from '../../../application/use-cases/listar-epa.use-case';
import { ObtenerEpaUseCase } from '../../../application/use-cases/obtener-epa.use-case';
import { ActualizarEpaUseCase } from '../../../application/use-cases/actualizar-epa.use-case';
import { EliminarEpaUseCase } from '../../../application/use-cases/eliminar-epa.use-case';
import { CrearEpaDto } from './dto/crear-epa.dto';
import { ActualizarEpaDto } from './dto/actualizar-epa.dto';

/**
 * Adaptador HTTP de epas.
 * GET /epas acepta filtros: tipoEpa, severidad, creadoPorUsuarioId, limite, pagina.
 */
@Controller('epas')
export class EpaController {
  constructor(
    private readonly crearUseCase: CrearEpaUseCase,
    private readonly listarUseCase: ListarEpaUseCase,
    private readonly obtenerUseCase: ObtenerEpaUseCase,
    private readonly actualizarUseCase: ActualizarEpaUseCase,
    private readonly eliminarUseCase: EliminarEpaUseCase,
  ) {}

  @Post()
  crear(@Body() dto: CrearEpaDto, @CurrentUser() usuario: JwtPayload) {
    return this.crearUseCase.execute({ ...dto, creadoPorUsuarioId: usuario.sub } as never);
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

  @Patch(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarEpaDto) {
    return this.actualizarUseCase.execute(id, dto as never);
  }

  /** Igual a PATCH; se mantiene por compatibilidad con los clientes existentes. */
  @Put(':id')
  reemplazar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarEpaDto) {
    return this.actualizarUseCase.execute(id, dto as never);
  }

  @Delete(':id')
  eliminar(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.eliminarUseCase.execute(id);
  }
}
