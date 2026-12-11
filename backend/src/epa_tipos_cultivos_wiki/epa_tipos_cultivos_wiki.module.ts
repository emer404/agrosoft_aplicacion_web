import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EpasModule } from '../epas/epas.module';
import { TiposCultivosWikiModule } from '../tipos_cultivos_wiki/tipos_cultivos_wiki.module';
import { EpaTipoCultivoWikiOrmEntity } from './infrastructure/persistence/epa-tipo-cultivo-wiki.orm-entity';
import { EpaTipoCultivoWikiTypeOrmRepository } from './infrastructure/persistence/epa-tipo-cultivo-wiki-typeorm.repository';
import { EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY } from './domain/ports/epa-tipo-cultivo-wiki-repository.port';
import { CrearEpaTipoCultivoWikiUseCase } from './application/use-cases/crear-epa-tipo-cultivo-wiki.use-case';
import { ListarEpaTipoCultivoWikiUseCase } from './application/use-cases/listar-epa-tipo-cultivo-wiki.use-case';
import { ObtenerEpaTipoCultivoWikiUseCase } from './application/use-cases/obtener-epa-tipo-cultivo-wiki.use-case';
import { EliminarEpaTipoCultivoWikiUseCase } from './application/use-cases/eliminar-epa-tipo-cultivo-wiki.use-case';
import { EpaTipoCultivoWikiController } from './infrastructure/http/controllers/epa-tipo-cultivo-wiki.controller';

/** Módulo epa_tipos_cultivos_wiki: une el puerto con su adaptador TypeORM. */
@Module({
  // forwardRef: los módulos padre (epas, tipos_cultivos_wiki) importan este
  // módulo para borrar los vínculos al eliminar lógicamente un registro.
  imports: [
    TypeOrmModule.forFeature([EpaTipoCultivoWikiOrmEntity]),
    forwardRef(() => EpasModule),
    forwardRef(() => TiposCultivosWikiModule),
  ],
  controllers: [EpaTipoCultivoWikiController],
  providers: [
    CrearEpaTipoCultivoWikiUseCase,
    ListarEpaTipoCultivoWikiUseCase,
    ObtenerEpaTipoCultivoWikiUseCase,
    EliminarEpaTipoCultivoWikiUseCase,
    { provide: EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY, useClass: EpaTipoCultivoWikiTypeOrmRepository },
  ],
  exports: [EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY, CrearEpaTipoCultivoWikiUseCase, ListarEpaTipoCultivoWikiUseCase, ObtenerEpaTipoCultivoWikiUseCase, EliminarEpaTipoCultivoWikiUseCase],
})
export class EpaTiposCultivosWikiModule {}
