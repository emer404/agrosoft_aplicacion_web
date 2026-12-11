import api from '../axiosConfig';
import type { MovimientoInsumosBackend } from './movimiento_insumosTypes';

export const getMovimientosInsumos = async (): Promise<
  MovimientoInsumosBackend[]
> => {
  const { data } = await api.get<MovimientoInsumosBackend[]>(
    '/movimientos-insumos',
  );
  return data;
};

export const getMovimientoInsumoById = async (
  id: number,
): Promise<MovimientoInsumosBackend> => {
  const { data } = await api.get<MovimientoInsumosBackend>(
    `/movimientos-insumos/${id}`,
  );
  return data;
};
