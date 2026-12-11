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

import { ActualizarLoteUseCase } from '../../../application/use-cases/actualizar-lote.use-case';
import { CrearLoteUseCase } from '../../../application/use-cases/crear-lote.use-case';
import { EliminarLoteUseCase } from '../../../application/use-cases/eliminar-lote.use-case';
import { ObtenerLoteUseCase } from '../../../application/use-cases/obtener-lote.use-case';
import { ObtenerLotesUseCase } from '../../../application/use-cases/obtener-lotes.use-case';
import { Lote } from '../../../domain/entities/lote.entity';
import { ActualizarLoteDto } from './dto/actualizar-lote.dto';
import { CrearLoteDto } from './dto/crear-lote.dto';

@Controller('lotes')
export class LoteController {
  constructor(
    private readonly crearLote: CrearLoteUseCase,
    private readonly obtenerLotes: ObtenerLotesUseCase,
    private readonly obtenerLote: ObtenerLoteUseCase,
    private readonly actualizarLote: ActualizarLoteUseCase,
    private readonly eliminarLote: EliminarLoteUseCase,
  ) {}

  @Post()
  crear(@Body() dto: CrearLoteDto) {
    return this.crearLote.ejecutar(new Lote(dto));
  }

  @Get()
  obtenerTodos() {
    return this.obtenerLotes.ejecutar();
  }

  @Get(':id')
  obtenerUno(@Param('id', ParseIntPipe) id: number) {
    return this.obtenerLote.ejecutar(id);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarLoteDto,
  ) {
    return this.actualizarLote.ejecutar(new Lote({ ...dto, id }));
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.eliminarLote.ejecutar(id);
  }
}
