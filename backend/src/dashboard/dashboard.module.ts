import { Module } from '@nestjs/common';

import { ObtenerResumenUseCase } from './application/use-cases/obtener-resumen.use-case';
import { DASHBOARD_REPOSITORY } from './domain/ports/dashboard-repository.port';
import { DashboardController } from './infrastructure/http/controllers/dashboard.controller';
import { DashboardTypeOrmRepository } from './infrastructure/persistence/dashboard-typeorm.repository';

@Module({
  controllers: [DashboardController],
  providers: [
    { provide: DASHBOARD_REPOSITORY, useClass: DashboardTypeOrmRepository },
    ObtenerResumenUseCase,
  ],
})
export class DashboardModule {}
