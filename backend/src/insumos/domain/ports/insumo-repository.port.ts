import { Insumo } from '../entities/insumo.entity';

/**
 * El Puerto es una INTERFAZ.
 * Define qué acciones puede hacer el dominio con los datos.
 */
export interface InsumoRepository {
  save(insumo: Insumo): Promise<Insumo>;
  findAll(): Promise<Insumo[]>;
  findById(id: number): Promise<Insumo | null>;
  /**
   * Igual que findById, pero bloquea la fila (SELECT ... FOR UPDATE) para que
   * dos movimientos concurrentes no lean el mismo stock. Solo debe usarse
   * dentro de una transacción, pasando su EntityManager.
   */
  findByIdParaActualizar(
    id: number,
    manager?: unknown,
  ): Promise<Insumo | null>;
  /** Actualiza únicamente el stock, dentro de la transacción del movimiento. */
  actualizarStock(
    id: number,
    stockUso: number,
    manager?: unknown,
  ): Promise<void>;
  update(id: number, insumo: Partial<Insumo>): Promise<Insumo>;
  delete(id: number): Promise<boolean>;
}

/**
 * Token de Inyección para el repositorio de insumos.
 * Se usa en los Casos de Uso y en el Módulo de NestJS.
 */
export const INSUMO_REPOSITORY = Symbol('INSUMO_REPOSITORY');
