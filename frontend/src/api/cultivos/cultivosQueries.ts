import api from '../axiosConfig';
import type { Cultivo } from './cultivosTypes';

export const obtenerCultivos = async (): Promise<Cultivo[]> => {
  const respuesta = await api.get<Cultivo[]>('/cultivos');
  return respuesta.data;
};

export const obtenerCultivo = async (id: number): Promise<Cultivo> => {
  const respuesta = await api.get<Cultivo>(`/cultivos/${id}`);
  return respuesta.data;
};
