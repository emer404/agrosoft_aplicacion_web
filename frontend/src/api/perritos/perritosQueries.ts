import api from '../axiosConfig';
import type { Perrito, VentaPerrito } from './perritosTypes';

export const obtenerPerritos = async (): Promise<Perrito[]> => {
  const respuesta = await api.get<Perrito[]>('/perritos');
  return respuesta.data;
};

export const obtenerVentasPerritos = async (): Promise<VentaPerrito[]> => {
  const respuesta = await api.get<VentaPerrito[]>('/ventas-perritos');
  return respuesta.data;
};
