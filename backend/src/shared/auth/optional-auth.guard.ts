import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import type { Request } from 'express';
import { AUTH_COOKIE_NAME } from './auth-cookie';
import type { JwtPayload } from './jwt-payload';

/**
 * Autenticación opcional.
 *
 * A diferencia de JwtAuthGuard (global), no rechaza la petición cuando no hay
 * token: solo rellena `request.user` si el token presente es válido. Sirve para
 * endpoints @Public() que cambian de comportamiento según quién los llama,
 * como POST /usuarios (rol por defecto para el registro público, rol elegido
 * por un administrador autenticado).
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();

    const [type, bearerToken] = request.headers.authorization?.split(' ') ?? [];
    const cookieToken = request.cookies?.[AUTH_COOKIE_NAME] as unknown;
    const token =
      typeof cookieToken === 'string'
        ? cookieToken
        : type === 'Bearer'
          ? bearerToken
          : undefined;

    if (!token) {
      return true;
    }

    try {
      request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      // Token inválido o expirado: se trata como visitante anónimo.
    }

    return true;
  }
}
