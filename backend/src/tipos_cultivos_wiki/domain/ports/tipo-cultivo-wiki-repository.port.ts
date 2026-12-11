import { TipoCultivoWiki } from '../entities/tipo-cultivo-wiki.entity';
import type { TipoCultivoWikiProps } from '../entities/tipo-cultivo-wiki.entity';

/** Filtros aceptados por GET /tipos-cultivos-wiki (?campo=valor&limite=&pagina=). */
export type FiltrosTipoCultivoWiki = Record<string, unknown>;

/**
 * Puerto de salida: lo que el dominio necesita de la persistencia.
 * "manager" es opcional: permite ejecutar la operación dentro de una
 * transacción abierta por otro caso de uso (TransactionManagerPort).
 */
export interface TipoCultivoWikiRepository {
  crear(entidad: TipoCultivoWiki, manager?: unknown): Promise<TipoCultivoWiki>;
  buscar(clave: number, manager?: unknown): Promise<TipoCultivoWiki | null>;
  listar(filtros?: FiltrosTipoCultivoWiki, manager?: unknown): Promise<TipoCultivoWiki[]>;
  actualizar(entidad: TipoCultivoWiki, manager?: unknown): Promise<TipoCultivoWiki>;
  eliminar(clave: number, manager?: unknown): Promise<boolean>;
}

export type { TipoCultivoWikiProps };
export const TIPOS_CULTIVOS_WIKI_REPOSITORY = Symbol('TIPOS_CULTIVOS_WIKI_REPOSITORY');
