import { Epa } from '../entities/epa.entity';
import type { EpaProps } from '../entities/epa.entity';

/** Filtros aceptados por GET /epas (?campo=valor&limite=&pagina=). */
export type FiltrosEpa = Record<string, unknown>;

/**
 * Puerto de salida: lo que el dominio necesita de la persistencia.
 * "manager" es opcional: permite ejecutar la operación dentro de una
 * transacción abierta por otro caso de uso (TransactionManagerPort).
 */
export interface EpaRepository {
  crear(entidad: Epa, manager?: unknown): Promise<Epa>;
  buscar(clave: number, manager?: unknown): Promise<Epa | null>;
  listar(filtros?: FiltrosEpa, manager?: unknown): Promise<Epa[]>;
  actualizar(entidad: Epa, manager?: unknown): Promise<Epa>;
  eliminar(clave: number, manager?: unknown): Promise<boolean>;
}

export type { EpaProps };
export const EPAS_REPOSITORY = Symbol('EPAS_REPOSITORY');
