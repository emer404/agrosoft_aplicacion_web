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

import { ActualizarCultivoUseCase } from '../../../application/use-cases/actualizar-cultivo.use-case';
import { CrearCultivoUseCase } from '../../../application/use-cases/crear-cultivo.use-case';
import { EliminarCultivoUseCase } from '../../../application/use-cases/eliminar-cultivo.use-case';
import { ObtenerCultivoUseCase } from '../../../application/use-cases/obtener-cultivo.use-case';
import { ObtenerCultivosUseCase } from '../../../application/use-cases/obtener-cultivos.use-case';
import { Cultivo } from '../../../domain/entities/cultivo.entity';
import { ActualizarCultivoDto } from './dto/actualizar-cultivo.dto';
import { CrearCultivoDto } from './dto/crear-cultivo.dto';

@Controller('cultivos')
export class CultivoController {
  constructor(
    private readonly crearCultivo: CrearCultivoUseCase,
    private readonly obtenerCultivos: ObtenerCultivosUseCase,
    private readonly obtenerCultivo: ObtenerCultivoUseCase,
    private readonly actualizarCultivo: ActualizarCultivoUseCase,
    private readonly eliminarCultivo: EliminarCultivoUseCase,
  ) {}

  @Post()
  crear(@Body() dto: CrearCultivoDto) {
    return this.crearCultivo.ejecutar(new Cultivo({ ...dto }));
  }

  @Get()
  obtenerTodos() {
    return this.obtenerCultivos.ejecutar();
  }

  @Get(':id')
  obtenerUno(@Param('id', ParseIntPipe) id: number) {
    return this.obtenerCultivo.ejecutar(id);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarCultivoDto,
  ) {
    // Solo se cambian los campos que llegan en la petición
    return this.actualizarCultivo.ejecutar(new Cultivo({ ...dto, id }));
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.eliminarCultivo.ejecutar(id);
  }
}
