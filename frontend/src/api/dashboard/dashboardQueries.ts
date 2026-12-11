import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import api from '../axiosConfig';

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

export const obtenerResumen = async (
  periodo: PeriodoDashboard,
): Promise<ResumenDashboard> => {
  const respuesta = await api.get<ResumenDashboard>('/dashboard/resumen', {
    params: { periodo },
  });
  return respuesta.data;
};

export function useResumenDashboard(periodo: PeriodoDashboard) {
  return useQuery({
    queryKey: ['dashboard-resumen', periodo],
    queryFn: () => obtenerResumen(periodo),
  });
}

export function useMarcarTareaDashboard() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, hecha }: { id: number; hecha: boolean }) =>
      api.patch(`/actividades/${id}`, {
        estado: hecha ? 'completada' : 'pendiente',
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['dashboard-resumen'] }),
  });
}
