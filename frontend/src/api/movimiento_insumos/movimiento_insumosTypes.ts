export type TipoMovimientoInsumo = 'entrada' | 'salida';

/**
 * Movimiento tal como lo devuelve el backend. El stock y los costos los
 * calcula el servidor; el cliente solo envía insumo, tipo y cantidad.
 */
export interface MovimientoInsumosBackend {
  id: number;
  insumoId: number;
  tipo: TipoMovimientoInsumo;
  cantidadPresentacion: number;
  cantidadUso: number;
  costoUnitarioPresentacion: number;
  costoUnitarioUso: number;
  costoTotal: number;
  valorInventarioResultante: number;
  descripcion: string;
  actividadId: number | null;
  usuarioId: number;
  almacenOrigenId: number | null;
  almacenDestinoId: number | null;
  createdAt?: string;
}

export interface CreateMovimientoInsumosDto {
  insumoId: number;
  tipo: TipoMovimientoInsumo;
  cantidadUso: number;
  descripcion?: string;
  actividadId?: number;
  almacenOrigenId?: number;
  almacenDestinoId?: number;
}
