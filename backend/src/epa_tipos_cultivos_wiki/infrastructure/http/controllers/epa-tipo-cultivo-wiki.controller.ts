import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CrearEpaTipoCultivoWikiUseCase } from '../../../application/use-cases/crear-epa-tipo-cultivo-wiki.use-case';
import { ListarEpaTipoCultivoWikiUseCase } from '../../../application/use-cases/listar-epa-tipo-cultivo-wiki.use-case';
import { ObtenerEpaTipoCultivoWikiUseCase } from '../../../application/use-cases/obtener-epa-tipo-cultivo-wiki.use-case';
import { EliminarEpaTipoCultivoWikiUseCase } from '../../../application/use-cases/eliminar-epa-tipo-cultivo-wiki.use-case';
import { CrearEpaTipoCultivoWikiDto } from './dto/crear-epa-tipo-cultivo-wiki.dto';

/**
 * Adaptador HTTP de epa_tipos_cultivos_wiki.
 * GET /epas-tipos-cultivo acepta filtros: epaId, tipoCultivoWikiId, limite, pagina.
 */
@Controller('epas-tipos-cultivo')
export class EpaTipoCultivoWikiController {
  constructor(
    private readonly crearUseCase: CrearEpaTipoCultivoWikiUseCase,
    private readonly listarUseCase: ListarEpaTipoCultivoWikiUseCase,
    private readonly obtenerUseCase: ObtenerEpaTipoCultivoWikiUseCase,
    private readonly eliminarUseCase: EliminarEpaTipoCultivoWikiUseCase,
  ) {}

  @Post()
  crear(@Body() dto: CrearEpaTipoCultivoWikiDto) {
    return this.crearUseCase.execute(dto as never);
  }

  @Get()
  listar(@Query() query: Record<string, unknown>) {
    return this.listarUseCase.execute(query);
  }

  @Get(':epaId/:tipoCultivoWikiId')
  obtener(
    @Param('epaId', ParseIntPipe) epaId: number,
    @Param('tipoCultivoWikiId', ParseIntPipe) tipoCultivoWikiId: number,
  ) {
    return this.obtenerUseCase.execute({ epaId, tipoCultivoWikiId });
  }

  @Delete(':epaId/:tipoCultivoWikiId')
  eliminar(
    @Param('epaId', ParseIntPipe) epaId: number,
    @Param('tipoCultivoWikiId', ParseIntPipe) tipoCultivoWikiId: number,
  ) {
    return this.eliminarUseCase.execute({ epaId, tipoCultivoWikiId });
  }
}
