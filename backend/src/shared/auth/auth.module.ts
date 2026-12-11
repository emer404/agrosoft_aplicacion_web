import { Global, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import type { JwtSignOptions } from '@nestjs/jwt';

import { RolesModule } from '../../roles/roles.module';
import { JwtAuthGuard } from './jwt-auth.guard';
import { OptionalAuthGuard } from './optional-auth.guard';
import { PermisosGuard } from './permisos.guard';
import { PermisosService } from './permisos.service';
import { RateLimitGuard } from './rate-limit.guard';
import { RolesGuard } from './roles.guard';

/**
 * Configuración única de JWT (firma y verificación) y guards globales.
 *
 * Orden de ejecución:
 *   1. JwtAuthGuard  → exige token salvo @Public()
 *   2. RolesGuard    → aplica @Roles(...)
 *   3. PermisosGuard → aplica @Permisos(...)
 *
 * RateLimitGuard no es global: se aplica explícitamente con @UseGuards(...)
 * junto a @RateLimit(...) en los endpoints sensibles.
 */
@Global()
@Module({
  imports: [
    RolesModule,
    JwtModule.registerAsync({
      global: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: config.get<string>('JWT_EXPIRES_IN') ?? '8h',
        } as JwtSignOptions,
      }),
    }),
  ],
  providers: [
    PermisosService,
    RateLimitGuard,
    OptionalAuthGuard,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermisosGuard,
    },
  ],
  exports: [PermisosService, RateLimitGuard, OptionalAuthGuard],
})
export class AuthModule {}
