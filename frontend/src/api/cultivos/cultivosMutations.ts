import api from '../axiosConfig';
import type { ActualizarCultivoDto, CrearCultivoDto } from './cultivosTypes';

export const crearCultivo = async (
  cultivo: CrearCultivoDto,
): Promise<void> => {
  await api.post('/cultivos', cultivo);
};

export const actualizarCultivo = async (
  id: number,
  cultivo: ActualizarCultivoDto,
): Promise<void> => {
  await api.put(`/cultivos/${id}`, cultivo);
};

export const eliminarCultivo = async (id: number): Promise<void> => {
  await api.delete(`/cultivos/${id}`);
};
