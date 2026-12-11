import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EpaTiposCultivosWikiModule } from '../epa_tipos_cultivos_wiki/epa_tipos_cultivos_wiki.module';
import { TipoCultivoWikiOrmEntity } from './infrastructure/persistence/tipo-cultivo-wiki.orm-entity';
import { TipoCultivoWikiTypeOrmRepository } from './infrastructure/persistence/tipo-cultivo-wiki-typeorm.repository';
import { TIPOS_CULTIVOS_WIKI_REPOSITORY } from './domain/ports/tipo-cultivo-wiki-repository.port';
import { CrearTipoCultivoWikiUseCase } from './application/use-cases/crear-tipo-cultivo-wiki.use-case';
import { ListarTipoCultivoWikiUseCase } from './application/use-cases/listar-tipo-cultivo-wiki.use-case';
import { ObtenerTipoCultivoWikiUseCase } from './application/use-cases/obtener-tipo-cultivo-wiki.use-case';
import { ActualizarTipoCultivoWikiUseCase } from './application/use-cases/actualizar-tipo-cultivo-wiki.use-case';
import { EliminarTipoCultivoWikiUseCase } from './application/use-cases/eliminar-tipo-cultivo-wiki.use-case';
import { TipoCultivoWikiController } from './infrastructure/http/controllers/tipo-cultivo-wiki.controller';

/** Módulo tipos_cultivos_wiki: une el puerto con su adaptador TypeORM. */
@Module({
  // forwardRef: el módulo de vínculos importa este módulo para validar el
  // tipo de cultivo al crear un vínculo; este lo importa para limpiarlos
  // al eliminarlo lógicamente.
  imports: [
    TypeOrmModule.forFeature([TipoCultivoWikiOrmEntity]),
    forwardRef(() => EpaTiposCultivosWikiModule),
  ],
  controllers: [TipoCultivoWikiController],
  providers: [
    CrearTipoCultivoWikiUseCase,
    ListarTipoCultivoWikiUseCase,
    ObtenerTipoCultivoWikiUseCase,
    ActualizarTipoCultivoWikiUseCase,
    EliminarTipoCultivoWikiUseCase,
    { provide: TIPOS_CULTIVOS_WIKI_REPOSITORY, useClass: TipoCultivoWikiTypeOrmRepository },
  ],
  exports: [TIPOS_CULTIVOS_WIKI_REPOSITORY, CrearTipoCultivoWikiUseCase, ListarTipoCultivoWikiUseCase, ObtenerTipoCultivoWikiUseCase, ActualizarTipoCultivoWikiUseCase, EliminarTipoCultivoWikiUseCase],
})
export class TiposCultivosWikiModule {}
