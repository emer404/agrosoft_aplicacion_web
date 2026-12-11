import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ActualizarSubloteUseCase } from './application/use-cases/actualizar-sublote.use-case';
import { CrearSubloteUseCase } from './application/use-cases/crear-sublote.use-case';
import { EliminarSubloteUseCase } from './application/use-cases/eliminar-sublote.use-case';
import { ObtenerSubloteUseCase } from './application/use-cases/obtener-sublote.use-case';
import { ObtenerSublotesUseCase } from './application/use-cases/obtener-sublotes.use-case';
import { SUBLOTE_REPOSITORY } from './domain/ports/sublote.repository.port';
import { SubloteController } from './infrastructure/http/controllers/sublote.controller';
import { SubloteTypeOrmRepository } from './infrastructure/persistence/sublote-typeorm.repository';
import { SubloteOrmEntity } from './infrastructure/persistence/sublote.orm-entity';

@Module({
  imports: [TypeOrmModule.forFeature([SubloteOrmEntity])],
  controllers: [SubloteController],
  providers: [
    { provide: SUBLOTE_REPOSITORY, useClass: SubloteTypeOrmRepository },
    CrearSubloteUseCase,
    ObtenerSublotesUseCase,
    ObtenerSubloteUseCase,
    ActualizarSubloteUseCase,
    EliminarSubloteUseCase,
  ],
  exports: [SUBLOTE_REPOSITORY],
})
export class SublotesModule {}
