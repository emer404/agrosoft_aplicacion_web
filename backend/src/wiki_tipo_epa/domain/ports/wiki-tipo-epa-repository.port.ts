import { WikiTipoEpa } from '../entities/wiki-tipo-epa.entity';
import type { WikiTipoEpaProps } from '../entities/wiki-tipo-epa.entity';

/** Filtros aceptados por GET /wiki-tipos-epa (?campo=valor&limite=&pagina=). */
export type FiltrosWikiTipoEpa = Record<string, unknown>;

/**
 * Puerto de salida: lo que el dominio necesita de la persistencia.
 * "manager" es opcional: permite ejecutar la operación dentro de una
 * transacción abierta por otro caso de uso (TransactionManagerPort).
 */
export interface WikiTipoEpaRepository {
  crear(entidad: WikiTipoEpa, manager?: unknown): Promise<WikiTipoEpa>;
  buscar(clave: number, manager?: unknown): Promise<WikiTipoEpa | null>;
  listar(filtros?: FiltrosWikiTipoEpa, manager?: unknown): Promise<WikiTipoEpa[]>;
  actualizar(entidad: WikiTipoEpa, manager?: unknown): Promise<WikiTipoEpa>;
  eliminar(clave: number, manager?: unknown): Promise<boolean>;
}

export type { WikiTipoEpaProps };
export const WIKI_TIPO_EPA_REPOSITORY = Symbol('WIKI_TIPO_EPA_REPOSITORY');
