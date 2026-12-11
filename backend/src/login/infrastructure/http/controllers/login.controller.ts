import {
  Body,
  Controller,
  HttpCode,
  Post,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';

import {
  AUTH_COOKIE_NAME,
  opcionesCookieSesion,
} from '../../../../shared/auth/auth-cookie';
import { Public } from '../../../../shared/auth/public.decorator';
import { RateLimit } from '../../../../shared/auth/rate-limit.decorator';
import { RateLimitGuard } from '../../../../shared/auth/rate-limit.guard';
import { LoginLockoutService } from '../../../application/services/login-lockout.service';
import { LoginUseCase } from '../../../application/use-cases/login.use-case';
import { LoginDto } from './dto/login.dto';

const QUINCE_MINUTOS = 15 * 60 * 1000;

@Public()
@Controller('login')
export class LoginController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly loginLockout: LoginLockoutService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Inicio de sesión.
   *
   * Doble protección contra fuerza bruta:
   * - Rate limiting por IP (RateLimitGuard): 10 intentos cada 15 minutos.
   * - Bloqueo progresivo por correo (LoginLockoutService): tras 5 intentos
   *   fallidos la cuenta se bloquea de forma creciente (1 → 5 → 15 → 30 min).
   *
   * El JWT no se devuelve en el cuerpo: viaja en una cookie HttpOnly (Secure y
   * SameSite configurables) para que el JavaScript del navegador nunca lo lea.
   */
  @UseGuards(RateLimitGuard)
  @RateLimit({ limite: 10, ventanaMs: QUINCE_MINUTOS })
  @Post()
  @HttpCode(200)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    const correo = dto.correo.trim().toLowerCase();

    this.loginLockout.verificarBloqueo(correo);

    try {
      const { accessToken, usuario } = await this.loginUseCase.execute(dto);
      this.loginLockout.registrarExito(correo);

      // Con «Recordarme» la cookie persiste hasta que expire el token (30d por
      // defecto). Sin marcar, es una cookie de sesión: el navegador la elimina
      // al cerrarse y el usuario deberá iniciar sesión de nuevo.
      res.cookie(
        AUTH_COOKIE_NAME,
        accessToken,
        dto.recordarme === true
          ? opcionesCookieSesion(this.vigenciaRestante(accessToken))
          : opcionesCookieSesion(),
      );

      return { usuario };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        this.loginLockout.registrarFallo(correo);
      }
      throw error;
    }
  }

  /** Cierra la sesión eliminando la cookie del navegador. */
  @Post('logout')
  @HttpCode(200)
  logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie(AUTH_COOKIE_NAME, opcionesCookieSesion());
    return { message: 'Sesión cerrada correctamente' };
  }

  /** Alinea la vida de la cookie con la expiración real del JWT. */
  private vigenciaRestante(token: string): number | undefined {
    const payload = this.jwtService.decode<{ exp?: number }>(token);
    if (!payload?.exp) return undefined;
    return payload.exp * 1000 - Date.now();
  }
}
