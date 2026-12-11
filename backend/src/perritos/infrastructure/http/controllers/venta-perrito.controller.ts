import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';

import { CurrentUser } from '../../../../shared/auth/current-user.decorator';
import type { JwtPayload } from '../../../../shared/auth/jwt-payload';
import { Permisos } from '../../../../shared/auth/permisos.decorator';
import { AnularVentaPerritoUseCase } from '../../../application/use-cases/anular-venta-perrito.use-case';
import { ListarVentasPerritosUseCase } from '../../../application/use-cases/listar-ventas-perritos.use-case';
import { ObtenerVentaPerritoUseCase } from '../../../application/use-cases/obtener-venta-perrito.use-case';
import { VenderPerritoUseCase } from '../../../application/use-cases/vender-perrito.use-case';
import { AnularVentaPerritoDto } from './dto/anular-venta-perrito.dto';
import { ListarVentasPerritosQuery } from './dto/listar-ventas-perritos.query';
import { VenderPerritoDto } from './dto/vender-perrito.dto';

@Controller('ventas-perritos')
export class VentaPerritoController {
  constructor(
    private readonly venderPerrito: VenderPerritoUseCase,
    private readonly listarVentas: ListarVentasPerritosUseCase,
    private readonly obtenerVenta: ObtenerVentaPerritoUseCase,
    private readonly anularVenta: AnularVentaPerritoUseCase,
  ) {}

  /** El vendedor es el usuario de la sesión, nunca un dato del body. */
  @Post()
  vender(@Body() dto: VenderPerritoDto, @CurrentUser() usuario: JwtPayload) {
    return this.venderPerrito.ejecutar(
      {
        perritoId: dto.perritoId,
        comprador: {
          nombre: dto.compradorNombre.trim(),
          documento: dto.compradorDocumento.trim(),
          telefono: dto.compradorTelefono?.trim() || null,
          correo: dto.compradorCorreo?.trim() || null,
        },
        precioVenta: dto.precioVenta,
        metodoPago: dto.metodoPago,
        observaciones: dto.observaciones,
      },
      usuario.sub,
    );
  }

  @Get()
  listar(@Query() query: ListarVentasPerritosQuery) {
    return this.listarVentas.ejecutar({
      estado: query.estado,
      perritoId: query.perritoId ? Number(query.perritoId) : undefined,
    });
  }

  @Get(':id')
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.obtenerVenta.ejecutar(id);
  }

  /** Mismo permiso que anular una venta general (el rol ADMIN siempre pasa). */
  @Permisos('ventas:anular')
  @Patch(':id/anular')
  anular(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AnularVentaPerritoDto,
    @CurrentUser() usuario: JwtPayload,
  ) {
    return this.anularVenta.ejecutar(id, dto.motivo.trim(), usuario.sub);
  }
}
