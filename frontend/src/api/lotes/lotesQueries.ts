import api from '../axiosConfig';
import type { Lote } from './lotesTypes';

export const obtenerLotes = async (): Promise<Lote[]> => {
  const respuesta = await api.get<Lote[]>('/lotes');
  return respuesta.data;
};

export const obtenerLote = async (id: number): Promise<Lote> => {
  const respuesta = await api.get<Lote>(`/lotes/${id}`);
  return respuesta.data;
};
