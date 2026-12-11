import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ActualizarCultivoUseCase } from './application/use-cases/actualizar-cultivo.use-case';
import { CrearCultivoUseCase } from './application/use-cases/crear-cultivo.use-case';
import { EliminarCultivoUseCase } from './application/use-cases/eliminar-cultivo.use-case';
import { ObtenerCultivoUseCase } from './application/use-cases/obtener-cultivo.use-case';
import { ObtenerCultivosUseCase } from './application/use-cases/obtener-cultivos.use-case';
import { CULTIVO_REPOSITORY } from './domain/ports/cultivo.repository.port';
import { CultivoController } from './infrastructure/http/controllers/cultivo.controller';
import { CultivoTypeOrmRepository } from './infrastructure/persistence/cultivo-typeorm.repository';
import { CultivoOrmEntity } from './infrastructure/persistence/cultivo.orm-entity';

@Module({
  imports: [TypeOrmModule.forFeature([CultivoOrmEntity])],
  controllers: [CultivoController],
  providers: [
    { provide: CULTIVO_REPOSITORY, useClass: CultivoTypeOrmRepository },
    CrearCultivoUseCase,
    ObtenerCultivosUseCase,
    ObtenerCultivoUseCase,
    ActualizarCultivoUseCase,
    EliminarCultivoUseCase,
  ],
  exports: [CULTIVO_REPOSITORY],
})
export class CultivosModule {}
