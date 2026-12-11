import api from '../axiosConfig';
import type {
  GuardarPerritoDto,
  VenderPerritoDto,
  VentaPerrito,
} from './perritosTypes';

export const crearPerrito = async (perrito: GuardarPerritoDto): Promise<void> => {
  await api.post('/perritos', perrito);
};

export const actualizarPerrito = async (
  id: number,
  perrito: Partial<GuardarPerritoDto>,
): Promise<void> => {
  await api.put(`/perritos/${id}`, perrito);
};

export const eliminarPerrito = async (id: number): Promise<void> => {
  await api.delete(`/perritos/${id}`);
};

export const venderPerrito = async (
  venta: VenderPerritoDto,
): Promise<VentaPerrito> => {
  const respuesta = await api.post<VentaPerrito>('/ventas-perritos', venta);
  return respuesta.data;
};

export const anularVentaPerrito = async (
  id: number,
  motivo: string,
): Promise<void> => {
  await api.patch(`/ventas-perritos/${id}/anular`, { motivo });
};
