import { Inject, Injectable } from '@nestjs/common';

import {
  DASHBOARD_REPOSITORY,
  type DashboardRepositoryPort,
  type PeriodoDashboard,
  type ResumenDashboard,
} from '../../domain/ports/dashboard-repository.port';

@Injectable()
export class ObtenerResumenUseCase {
  constructor(
    @Inject(DASHBOARD_REPOSITORY)
    private readonly repository: DashboardRepositoryPort,
  ) {}

  ejecutar(periodo: PeriodoDashboard): Promise<ResumenDashboard> {
    return this.repository.obtenerResumen(periodo);
  }
}
