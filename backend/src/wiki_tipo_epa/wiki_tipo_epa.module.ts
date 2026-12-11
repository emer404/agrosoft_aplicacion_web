import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WikiTipoEpaOrmEntity } from './infrastructure/persistence/wiki-tipo-epa.orm-entity';
import { WikiTipoEpaTypeOrmRepository } from './infrastructure/persistence/wiki-tipo-epa-typeorm.repository';
import { WIKI_TIPO_EPA_REPOSITORY } from './domain/ports/wiki-tipo-epa-repository.port';
import { CrearWikiTipoEpaUseCase } from './application/use-cases/crear-wiki-tipo-epa.use-case';
import { ListarWikiTipoEpaUseCase } from './application/use-cases/listar-wiki-tipo-epa.use-case';
import { ObtenerWikiTipoEpaUseCase } from './application/use-cases/obtener-wiki-tipo-epa.use-case';
import { ActualizarWikiTipoEpaUseCase } from './application/use-cases/actualizar-wiki-tipo-epa.use-case';
import { EliminarWikiTipoEpaUseCase } from './application/use-cases/eliminar-wiki-tipo-epa.use-case';
import { WikiTipoEpaController } from './infrastructure/http/controllers/wiki-tipo-epa.controller';

/** Módulo wiki_tipo_epa: une el puerto con su adaptador TypeORM. */
@Module({
  imports: [TypeOrmModule.forFeature([WikiTipoEpaOrmEntity])],
  controllers: [WikiTipoEpaController],
  providers: [
    CrearWikiTipoEpaUseCase,
    ListarWikiTipoEpaUseCase,
    ObtenerWikiTipoEpaUseCase,
    ActualizarWikiTipoEpaUseCase,
    EliminarWikiTipoEpaUseCase,
    { provide: WIKI_TIPO_EPA_REPOSITORY, useClass: WikiTipoEpaTypeOrmRepository },
  ],
  exports: [WIKI_TIPO_EPA_REPOSITORY, CrearWikiTipoEpaUseCase, ListarWikiTipoEpaUseCase, ObtenerWikiTipoEpaUseCase, ActualizarWikiTipoEpaUseCase, EliminarWikiTipoEpaUseCase],
})
export class WikiTipoEpaModule {}
