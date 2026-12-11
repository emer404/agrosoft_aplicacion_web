import type { Perrito } from '../entities/perrito.entity';
import type {
  EstadoVentaPerrito,
  VentaPerrito,
} from '../entities/venta-perrito.entity';

export const VENTA_PERRITO_REPOSITORY = Symbol('VENTA_PERRITO_REPOSITORY');

export interface FiltrosVentasPerritos {
  estado?: EstadoVentaPerrito;
  perritoId?: number;
}

export interface VentaPerritoRepositoryPort {
  /**
   * Registra una venta en una sola transacción: bloquea el perrito, deja que
   * `construir` aplique las reglas del dominio sobre el dato bloqueado, guarda
   * la venta y marca el perrito como "Vendido".
   */
  registrarVenta(
    perritoId: number,
    construir: (perrito: Perrito) => VentaPerrito,
  ): Promise<VentaPerrito>;

  /**
   * Anula una venta en una sola transacción: bloquea la venta, deja que
   * `aplicar` la modifique y devuelve el perrito a "Disponible".
   */
  anularVenta(
    ventaId: number,
    aplicar: (venta: VentaPerrito) => void,
  ): Promise<VentaPerrito>;

  listar(filtros: FiltrosVentasPerritos): Promise<VentaPerrito[]>;
  obtenerPorId(id: number): Promise<VentaPerrito | null>;
}
