import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';

import { ActualizarSubloteUseCase } from '../../../application/use-cases/actualizar-sublote.use-case';
import { CrearSubloteUseCase } from '../../../application/use-cases/crear-sublote.use-case';
import { EliminarSubloteUseCase } from '../../../application/use-cases/eliminar-sublote.use-case';
import { ObtenerSubloteUseCase } from '../../../application/use-cases/obtener-sublote.use-case';
import { ObtenerSublotesUseCase } from '../../../application/use-cases/obtener-sublotes.use-case';
import { Sublote } from '../../../domain/entities/sublote.entity';
import { ActualizarSubloteDto } from './dto/actualizar-sublote.dto';
import { CrearSubloteDto } from './dto/crear-sublote.dto';

@Controller('sublotes')
export class SubloteController {
  constructor(
    private readonly crearSublote: CrearSubloteUseCase,
    private readonly obtenerSublotes: ObtenerSublotesUseCase,
    private readonly obtenerSublote: ObtenerSubloteUseCase,
    private readonly actualizarSublote: ActualizarSubloteUseCase,
    private readonly eliminarSublote: EliminarSubloteUseCase,
  ) {}

  @Post()
  crear(@Body() dto: CrearSubloteDto) {
    return this.crearSublote.ejecutar(new Sublote(dto));
  }

  @Get()
  obtenerTodos() {
    return this.obtenerSublotes.ejecutar();
  }

  @Get(':id')
  obtenerUno(@Param('id', ParseIntPipe) id: number) {
    return this.obtenerSublote.ejecutar(id);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarSubloteDto,
  ) {
    return this.actualizarSublote.ejecutar(new Sublote({ ...dto, id }));
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.eliminarSublote.ejecutar(id);
  }
}
