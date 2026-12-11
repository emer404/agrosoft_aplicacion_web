import api from '../axiosConfig';
import type {
  ActualizarEpaDto,
  CrearEpaDto,
  Epa,
  TipoCultivoWiki,
  WikiTipoEpa,
} from './wikiAgronomicaTypes';

/** POST /epas */
export const crearEpa = async (epa: CrearEpaDto): Promise<Epa> => {
  const respuesta = await api.post<Epa>('/epas', epa);
  return respuesta.data;
};

/** PATCH /epas/:id */
export const actualizarEpa = async (
  id: number,
  epa: ActualizarEpaDto,
): Promise<Epa> => {
  const respuesta = await api.patch<Epa>(`/epas/${id}`, epa);
  return respuesta.data;
};

/** DELETE /epas/:id */
export const eliminarEpa = async (id: number): Promise<void> => {
  await api.delete(`/epas/${id}`);
};

/** POST /epas-tipos-cultivo: vincula una EPA con un tipo de cultivo. */
export const vincularEpaTipoCultivo = async (
  epaId: number,
  tipoCultivoWikiId: number,
): Promise<void> => {
  await api.post('/epas-tipos-cultivo', { epaId, tipoCultivoWikiId });
};

/** DELETE /epas-tipos-cultivo/:epaId/:tipoCultivoWikiId */
export const desvincularEpaTipoCultivo = async (
  epaId: number,
  tipoCultivoWikiId: number,
): Promise<void> => {
  await api.delete(`/epas-tipos-cultivo/${epaId}/${tipoCultivoWikiId}`);
};

/* ── Catálogos (sus escrituras requieren rol ADMIN) ─────────── */

/** POST /tipos-cultivos-wiki */
export const crearTipoCultivoWiki = async (datos: {
  nombre: string;
  descripcion?: string | null;
}): Promise<TipoCultivoWiki> => {
  const respuesta = await api.post<TipoCultivoWiki>(
    '/tipos-cultivos-wiki',
    datos,
  );
  return respuesta.data;
};

/** DELETE /tipos-cultivos-wiki/:id */
export const eliminarTipoCultivoWiki = async (id: number): Promise<void> => {
  await api.delete(`/tipos-cultivos-wiki/${id}`);
};

/** POST /wiki-tipos-epa */
export const crearWikiTipoEpa = async (datos: {
  nombre: string;
  descripcion?: string | null;
  tipoEpaEnum: string;
}): Promise<WikiTipoEpa> => {
  const respuesta = await api.post<WikiTipoEpa>('/wiki-tipos-epa', datos);
  return respuesta.data;
};

/** DELETE /wiki-tipos-epa/:id */
export const eliminarWikiTipoEpa = async (id: number): Promise<void> => {
  await api.delete(`/wiki-tipos-epa/${id}`);
};
