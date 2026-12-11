import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';

import { ActualizarPerritoUseCase } from '../../../application/use-cases/actualizar-perrito.use-case';
import { CrearPerritoUseCase } from '../../../application/use-cases/crear-perrito.use-case';
import { EliminarPerritoUseCase } from '../../../application/use-cases/eliminar-perrito.use-case';
import { ListarPerritosUseCase } from '../../../application/use-cases/listar-perritos.use-case';
import { ObtenerPerritoUseCase } from '../../../application/use-cases/obtener-perrito.use-case';
import { Perrito } from '../../../domain/entities/perrito.entity';
import { ActualizarPerritoDto } from './dto/actualizar-perrito.dto';
import { CrearPerritoDto } from './dto/crear-perrito.dto';
import { ListarPerritosQuery } from './dto/listar-perritos.query';

/** Copia solo los campos conocidos del DTO (ignora propiedades extra del body). */
const camposPerrito = (dto: Partial<CrearPerritoDto>): Partial<Perrito> => {
  const campos: Partial<Perrito> = {
    nombre: dto.nombre?.trim(),
    raza: dto.raza?.trim(),
    sexo: dto.sexo,
    fechaNacimiento: dto.fechaNacimiento,
    color: dto.color?.trim(),
    pesoKg: dto.pesoKg,
    vacunado: dto.vacunado,
    desparasitado: dto.desparasitado,
    microchip: dto.microchip,
    precio: dto.precio,
    estado: dto.estado,
    descripcion: dto.descripcion,
  };
  for (const clave of Object.keys(campos) as (keyof Perrito)[]) {
    if (campos[clave] === undefined) delete campos[clave];
  }
  return campos;
};

@Controller('perritos')
export class PerritoController {
  constructor(
    private readonly crearPerrito: CrearPerritoUseCase,
    private readonly listarPerritos: ListarPerritosUseCase,
    private readonly obtenerPerrito: ObtenerPerritoUseCase,
    private readonly actualizarPerrito: ActualizarPerritoUseCase,
    private readonly eliminarPerrito: EliminarPerritoUseCase,
  ) {}

  @Post()
  crear(@Body() dto: CrearPerritoDto) {
    return this.crearPerrito.ejecutar(new Perrito(camposPerrito(dto)));
  }

  @Get()
  listar(@Query() query: ListarPerritosQuery) {
    return this.listarPerritos.ejecutar({
      estado: query.estado,
      sexo: query.sexo,
      raza: query.raza?.trim() || undefined,
    });
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.obtenerPerrito.ejecutar(id);
  }

  @Put(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarPerritoDto,
  ) {
    return this.actualizarPerrito.ejecutar(id, camposPerrito(dto));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.eliminarPerrito.ejecutar(id);
  }
}
