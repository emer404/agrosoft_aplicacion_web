import api from '../axiosConfig';
import type { Sublote } from './sublotesTypes';

export const obtenerSublotes = async (): Promise<Sublote[]> => {
  const respuesta = await api.get<Sublote[]>('/sublotes');
  return respuesta.data;
};
