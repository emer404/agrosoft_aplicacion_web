import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { CurrentUser } from '../../../../shared/auth/current-user.decorator';
import type { JwtPayload } from '../../../../shared/auth/jwt-payload';
import { OptionalAuthGuard } from '../../../../shared/auth/optional-auth.guard';
import { Public } from '../../../../shared/auth/public.decorator';
import { RateLimit } from '../../../../shared/auth/rate-limit.decorator';
import { RateLimitGuard } from '../../../../shared/auth/rate-limit.guard';
import { Roles } from '../../../../shared/auth/roles.decorator';
import { ActualizarPerfilUseCase } from '../../../application/use-cases/actualizar-perfil.use-case';
import { ActualizarUsuarioUseCase } from '../../../application/use-cases/actualizar-usuario.use-case';
import { CrearUsuarioUseCase } from '../../../application/use-cases/crear-usuario.use-case';
import { EliminarUsuarioUseCase } from '../../../application/use-cases/eliminar-usuario.use-case';
import { ListarUsuariosUseCase } from '../../../application/use-cases/listar-usuarios.use-case';
import { RestablecerPasswordUseCase } from '../../../application/use-cases/restablecer-password.use-case';
import { ActualizarPerfilDto } from './dto/actualizar-perfil.dto';
import { ActualizarUsuarioDto } from './dto/actualizar-usuario.dto';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { RestablecerPasswordDto } from './dto/restablecer-password.dto';

const UNA_HORA = 60 * 60 * 1000;

@Controller('usuarios')
export class UsuarioController {
  constructor(
    private readonly crearUsuarioUseCase: CrearUsuarioUseCase,
    private readonly listarUsuariosUseCase: ListarUsuariosUseCase,
    private readonly actualizarUsuarioUseCase: ActualizarUsuarioUseCase,
    private readonly actualizarPerfilUseCase: ActualizarPerfilUseCase,
    private readonly eliminarUsuarioUseCase: EliminarUsuarioUseCase,
    private readonly restablecerPasswordUseCase: RestablecerPasswordUseCase,
  ) {}

  // ─── GET /usuarios ──────────────────────────────────────────────────────────
  /** Listado de cuentas (sin eliminadas). Solo administradores. */
  @Roles('ADMIN')
  @Get()
  listar() {
    return this.listarUsuariosUseCase.execute();
  }

  // ─── POST /usuarios ─────────────────────────────────────────────────────────
  /**
   * Registro público de una cuenta nueva (sin JWT).
   *
   * Es un endpoint abierto que escribe en la BD, así que lleva el mismo
   * rate limit por IP que login/email-codes: sin él se pueden crear cuentas
   * masivamente. El límite es más estricto porque un alta legítima es un caso
   * aislado: 5 registros por hora desde la misma IP.
   *
   * OptionalAuthGuard no bloquea a los visitantes: solo permite saber si el
   * alta la hace un administrador con sesión, único caso en el que se respeta
   * el `rolId` enviado (el resto recibe el rol por defecto).
   */
  @Public()
  @UseGuards(OptionalAuthGuard, RateLimitGuard)
  @RateLimit({ limite: 5, ventanaMs: UNA_HORA })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  crear(@Body() dto: CrearUsuarioDto, @CurrentUser() solicitante?: JwtPayload) {
    return this.crearUsuarioUseCase.execute({
      ...dto,
      solicitanteRolId: solicitante?.rolId,
    });
  }

  // ─── PATCH /usuarios/perfil ─────────────────────────────────────────────────
  /**
   * Edición de los propios datos (nombre, apellido y correo).
   *
   * Va antes de `PATCH /usuarios/:id` porque Nest compara en orden de
   * declaración: con `:id` delante, «perfil» entraría en ParseIntPipe y
   * respondería 400. Sin @Roles, basta con estar autenticado y el id sale del
   * JWT, no de la URL: nadie puede editar la cuenta de otro por aquí.
   */
  @Patch('perfil')
  actualizarPerfil(
    @Body() dto: ActualizarPerfilDto,
    @CurrentUser() solicitante: JwtPayload,
  ) {
    return this.actualizarPerfilUseCase.execute(solicitante.sub, dto);
  }

  // ─── PATCH /usuarios/:id ────────────────────────────────────────────────────
  /** Edición de nombre, apellido, correo, rol y estado. Solo administradores. */
  @Roles('ADMIN')
  @Patch(':id')
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ActualizarUsuarioDto,
  ) {
    return this.actualizarUsuarioUseCase.execute(id, dto);
  }

  // ─── DELETE /usuarios/:id ───────────────────────────────────────────────────
  /** Borrado lógico de una cuenta. Ningún administrador puede borrarse a sí mismo. */
  @Roles('ADMIN')
  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async eliminar(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() solicitante: JwtPayload,
  ) {
    await this.eliminarUsuarioUseCase.execute(id, solicitante.sub);

    return { deleted: true };
  }

  // ─── POST /usuarios/restablecer-password ─────────────────────────────────────
  /**
   * Cambia la contraseña usando el token temporal emitido al verificar el
   * código de recuperación. No requiere sesión iniciada.
   */
  @Public()
  @UseGuards(RateLimitGuard)
  @RateLimit({ limite: 10, ventanaMs: 15 * 60 * 1000 })
  @Post('restablecer-password')
  @HttpCode(HttpStatus.OK)
  restablecerPassword(@Body() dto: RestablecerPasswordDto) {
    return this.restablecerPasswordUseCase.execute(dto);
  }
}
