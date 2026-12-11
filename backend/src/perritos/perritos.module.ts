import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ActualizarPerritoUseCase } from './application/use-cases/actualizar-perrito.use-case';
import { AnularVentaPerritoUseCase } from './application/use-cases/anular-venta-perrito.use-case';
import { CrearPerritoUseCase } from './application/use-cases/crear-perrito.use-case';
import { EliminarPerritoUseCase } from './application/use-cases/eliminar-perrito.use-case';
import { ListarPerritosUseCase } from './application/use-cases/listar-perritos.use-case';
import { ListarVentasPerritosUseCase } from './application/use-cases/listar-ventas-perritos.use-case';
import { ObtenerPerritoUseCase } from './application/use-cases/obtener-perrito.use-case';
import { ObtenerVentaPerritoUseCase } from './application/use-cases/obtener-venta-perrito.use-case';
import { VenderPerritoUseCase } from './application/use-cases/vender-perrito.use-case';
import { PERRITO_REPOSITORY } from './domain/ports/perrito.repository.port';
import { VENTA_PERRITO_REPOSITORY } from './domain/ports/venta-perrito.repository.port';
import { PerritoController } from './infrastructure/http/controllers/perrito.controller';
import { VentaPerritoController } from './infrastructure/http/controllers/venta-perrito.controller';
import { PerritoTypeOrmRepository } from './infrastructure/persistence/perrito-typeorm.repository';
import { PerritoOrmEntity } from './infrastructure/persistence/perrito.orm-entity';
import { VentaPerritoTypeOrmRepository } from './infrastructure/persistence/venta-perrito-typeorm.repository';
import { VentaPerritoOrmEntity } from './infrastructure/persistence/venta-perrito.orm-entity';

/** Venta de perritos: catálogo (/perritos) y ventas (/ventas-perritos). */
@Module({
  imports: [
    TypeOrmModule.forFeature([PerritoOrmEntity, VentaPerritoOrmEntity]),
  ],
  controllers: [PerritoController, VentaPerritoController],
  providers: [
    { provide: PERRITO_REPOSITORY, useClass: PerritoTypeOrmRepository },
    {
      provide: VENTA_PERRITO_REPOSITORY,
      useClass: VentaPerritoTypeOrmRepository,
    },
    CrearPerritoUseCase,
    ListarPerritosUseCase,
    ObtenerPerritoUseCase,
    ActualizarPerritoUseCase,
    EliminarPerritoUseCase,
    VenderPerritoUseCase,
    ListarVentasPerritosUseCase,
    ObtenerVentaPerritoUseCase,
    AnularVentaPerritoUseCase,
  ],
})
export class PerritosModule {}
