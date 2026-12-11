import api from '../axiosConfig';
import type { ActualizarLoteDto, CrearLoteDto } from './lotesTypes';

export const crearLote = async (lote: CrearLoteDto): Promise<void> => {
  await api.post('/lotes', lote);
};

export const actualizarLote = async (
  id: number,
  lote: ActualizarLoteDto,
): Promise<void> => {
  await api.put(`/lotes/${id}`, lote);
};

export const eliminarLote = async (id: number): Promise<void> => {
  await api.delete(`/lotes/${id}`);
};
