import api from '../axiosConfig';
import type { ActualizarSubloteDto, CrearSubloteDto } from './sublotesTypes';

export const crearSublote = async (
  sublote: CrearSubloteDto,
): Promise<void> => {
  await api.post('/sublotes', sublote);
};

export const actualizarSublote = async (
  id: number,
  sublote: ActualizarSubloteDto,
): Promise<void> => {
  await api.put(`/sublotes/${id}`, sublote);
};

export const eliminarSublote = async (id: number): Promise<void> => {
  await api.delete(`/sublotes/${id}`);
};
