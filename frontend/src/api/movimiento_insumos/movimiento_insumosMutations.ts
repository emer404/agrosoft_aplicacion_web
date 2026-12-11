import api from '../axiosConfig';
import type {
  MovimientoInsumosBackend,
  CreateMovimientoInsumosDto,
} from './movimiento_insumosTypes';

/**
 * Registra una entrada o salida de inventario. El backend actualiza el stock
 * y guarda el movimiento en una sola transacción, con el usuario del JWT.
 */
export const createMovimientoInsumos = async (
  dto: CreateMovimientoInsumosDto,
): Promise<MovimientoInsumosBackend> => {
  const { data } = await api.post<MovimientoInsumosBackend>(
    '/movimientos-insumos',
    dto,
  );
  return data;
};
