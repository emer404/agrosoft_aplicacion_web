import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EpaTiposCultivosWikiModule } from '../epa_tipos_cultivos_wiki/epa_tipos_cultivos_wiki.module';
import { EpaOrmEntity } from './infrastructure/persistence/epa.orm-entity';
import { EpaTypeOrmRepository } from './infrastructure/persistence/epa-typeorm.repository';
import { EPAS_REPOSITORY } from './domain/ports/epa-repository.port';
import { CrearEpaUseCase } from './application/use-cases/crear-epa.use-case';
import { ListarEpaUseCase } from './application/use-cases/listar-epa.use-case';
import { ObtenerEpaUseCase } from './application/use-cases/obtener-epa.use-case';
import { ActualizarEpaUseCase } from './application/use-cases/actualizar-epa.use-case';
import { EliminarEpaUseCase } from './application/use-cases/eliminar-epa.use-case';
import { EpaController } from './infrastructure/http/controllers/epa.controller';

/** Módulo epas: une el puerto con su adaptador TypeORM. */
@Module({
  // forwardRef: el módulo de vínculos importa EpasModule para validar la EPA
  // al crear un vínculo; este lo importa para limpiarlos al eliminarla.
  imports: [
    TypeOrmModule.forFeature([EpaOrmEntity]),
    forwardRef(() => EpaTiposCultivosWikiModule),
  ],
  controllers: [EpaController],
  providers: [
    CrearEpaUseCase,
    ListarEpaUseCase,
    ObtenerEpaUseCase,
    ActualizarEpaUseCase,
    EliminarEpaUseCase,
    { provide: EPAS_REPOSITORY, useClass: EpaTypeOrmRepository },
  ],
  exports: [EPAS_REPOSITORY, CrearEpaUseCase, ListarEpaUseCase, ObtenerEpaUseCase, ActualizarEpaUseCase, EliminarEpaUseCase],
})
export class EpasModule {}
