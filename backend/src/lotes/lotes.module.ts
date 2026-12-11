import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ActualizarLoteUseCase } from './application/use-cases/actualizar-lote.use-case';
import { CrearLoteUseCase } from './application/use-cases/crear-lote.use-case';
import { EliminarLoteUseCase } from './application/use-cases/eliminar-lote.use-case';
import { ObtenerLoteUseCase } from './application/use-cases/obtener-lote.use-case';
import { ObtenerLotesUseCase } from './application/use-cases/obtener-lotes.use-case';
import { LOTE_REPOSITORY } from './domain/ports/lote.repository.port';
import { LoteController } from './infrastructure/http/controllers/lote.controller';
import { LoteTypeOrmRepository } from './infrastructure/persistence/lote-typeorm.repository';
import { LoteOrmEntity } from './infrastructure/persistence/lote.orm-entity';

@Module({
  imports: [TypeOrmModule.forFeature([LoteOrmEntity])],
  controllers: [LoteController],
  providers: [
    { provide: LOTE_REPOSITORY, useClass: LoteTypeOrmRepository },
    CrearLoteUseCase,
    ObtenerLotesUseCase,
    ObtenerLoteUseCase,
    ActualizarLoteUseCase,
    EliminarLoteUseCase,
  ],
  exports: [LOTE_REPOSITORY],
})
export class LotesModule {}
