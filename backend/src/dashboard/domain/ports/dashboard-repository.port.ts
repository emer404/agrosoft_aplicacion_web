export const DASHBOARD_REPOSITORY = Symbol('DASHBOARD_REPOSITORY');

export type PeriodoDashboard = 'hoy' | 'semana' | 'mes';

export interface ResumenDashboard {
  periodo: PeriodoDashboard;
  areaSembradaHa: number;
  cultivosActivos: number;
  areaPorCultivo: Array<{
    nombre: string;
    hectareas: number;
  }>;
  lotesActivos: number;
  lotesTotal: number;
  insumosAgotados: number;
  insumosAgotadosDetalle: Array<{
    id: number;
    nombre: string;
    stock: number;
    unidad: string;
  }>;
  alertas: Array<{
    id: number;
    nombre: string;
    tipo: string;
    severidad: string;
    incidencia: number;
    cultivo: string | null;
    ultimaDeteccion: string | null;
  }>;
  totalAlertas: number;
  alertasSeveridadAlta: number;
  actividadReciente: Array<{
    id: number;
    titulo: string;
    modulo: string;
    responsable: string;
    fecha: string;
    estado: string;
  }>;
  tareasHoy: Array<{
    id: number;
    titulo: string;
    etiqueta: string;
    estado: string;
    hecha: boolean;
  }>;
  riegoProximo: {
    id: number;
    titulo: string;
    fechaProgramada: string | null;
    estado: string;
  } | null;
}

export interface DashboardRepositoryPort {
  obtenerResumen(periodo: PeriodoDashboard): Promise<ResumenDashboard>;
}
