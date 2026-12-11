import { EpaTipoCultivoWiki } from '../entities/epa-tipo-cultivo-wiki.entity';
import type { EpaTipoCultivoWikiProps } from '../entities/epa-tipo-cultivo-wiki.entity';

/** Filtros aceptados por GET /epas-tipos-cultivo (?campo=valor&limite=&pagina=). */
export type FiltrosEpaTipoCultivoWiki = Record<string, unknown>;

/**
 * Puerto de salida: lo que el dominio necesita de la persistencia.
 * "manager" es opcional: permite ejecutar la operación dentro de una
 * transacción abierta por otro caso de uso (TransactionManagerPort).
 */
export interface EpaTipoCultivoWikiRepository {
  crear(entidad: EpaTipoCultivoWiki, manager?: unknown): Promise<EpaTipoCultivoWiki>;
  buscar(clave: { epaId: number; tipoCultivoWikiId: number }, manager?: unknown): Promise<EpaTipoCultivoWiki | null>;
  listar(filtros?: FiltrosEpaTipoCultivoWiki, manager?: unknown): Promise<EpaTipoCultivoWiki[]>;
  eliminar(clave: { epaId: number; tipoCultivoWikiId: number }, manager?: unknown): Promise<boolean>;
  /** Borra físicamente todos los vínculos de una EPA (usado al eliminarla lógicamente). */
  eliminarPorEpa(epaId: number, manager?: unknown): Promise<number>;
  /** Borra físicamente todos los vínculos de un tipo de cultivo (usado al eliminarlo lógicamente). */
  eliminarPorTipoCultivo(tipoCultivoWikiId: number, manager?: unknown): Promise<number>;
}

export type { EpaTipoCultivoWikiProps };
export const EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY = Symbol('EPA_TIPOS_CULTIVOS_WIKI_REPOSITORY');
