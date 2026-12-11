import api from '../axiosConfig';
import type {
  Epa,
  EpaTipoCultivoWiki,
  TipoCultivoWiki,
  WikiTipoEpa,
} from './wikiAgronomicaTypes';

/** GET /epas. El backend acepta tipoEpa, severidad, creadoPorUsuarioId, limite y pagina. */
export const obtenerEpas = async (): Promise<Epa[]> => {
  const respuesta = await api.get<Epa[]>('/epas');
  return respuesta.data;
};

export const obtenerEpa = async (id: number): Promise<Epa> => {
  const respuesta = await api.get<Epa>(`/epas/${id}`);
  return respuesta.data;
};

/** GET /tipos-cultivos-wiki */
export const obtenerTiposCultivosWiki = async (): Promise<TipoCultivoWiki[]> => {
  const respuesta = await api.get<TipoCultivoWiki[]>('/tipos-cultivos-wiki');
  return respuesta.data;
};

/** GET /wiki-tipos-epa */
export const obtenerWikiTiposEpa = async (): Promise<WikiTipoEpa[]> => {
  const respuesta = await api.get<WikiTipoEpa[]>('/wiki-tipos-epa');
  return respuesta.data;
};

/** GET /epas-tipos-cultivo (opcionalmente filtrado por epaId). */
export const obtenerEpasTiposCultivo = async (
  epaId?: number,
): Promise<EpaTipoCultivoWiki[]> => {
  const respuesta = await api.get<EpaTipoCultivoWiki[]>('/epas-tipos-cultivo', {
    params: epaId === undefined ? undefined : { epaId },
  });
  return respuesta.data;
};
