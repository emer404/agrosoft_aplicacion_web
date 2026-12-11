import { Controller, Get, Query } from '@nestjs/common';
import { IsIn, IsOptional } from 'class-validator';

import { ObtenerResumenUseCase } from '../../../application/use-cases/obtener-resumen.use-case';
import type { PeriodoDashboard } from '../../../domain/ports/dashboard-repository.port';

class ResumenDashboardQueryDto {
  @IsOptional()
  @IsIn(['hoy', 'semana', 'mes'])
  periodo?: PeriodoDashboard;
}

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly obtenerResumen: ObtenerResumenUseCase) {}

  @Get('resumen')
  resumen(@Query() query: ResumenDashboardQueryDto) {
    return this.obtenerResumen.ejecutar(query.periodo ?? 'hoy');
  }
}
