/** Tipos de EPA sembrados en backend/db/schema.sql (CHECK ck_epas_tipo). */
export const TIPOS_EPA = [
  'ENFERMEDAD',
  'PLAGA',
  'ARVENSE',
  'DEFICIENCIA',
] as const;

export type TipoEpa = (typeof TIPOS_EPA)[number];

/** Severidades válidas (CHECK ck_epas_severidad). */
export const SEVERIDADES_EPA = ['ALTA', 'MEDIA', 'BAJA'] as const;

export type SeveridadEpa = (typeof SEVERIDADES_EPA)[number];

export const NOMBRES_MES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

/** Lo que devuelve GET /epas (entidad de dominio serializada). */
export interface Epa {
  id: number;
  nombre: string;
  tipoEpa: string;
  nombreCientifico: string | null;
  agenteCausal: string | null;
  severidad: string;
  /** Porcentaje entre 0 y 100. */
  incidencia: number;
  ultimaDeteccion: string | null;
  cultivosAfectados: string[] | null;
  descripcion: string | null;
  sintomas: string | null;
  manejoYControl: string | null;
  mesesProbables: number[] | null;
  temporadas: string[] | null;
  notasEstacionalidad: string | null;
  fotosSintomas: string[] | null;
  fotosGenerales: string[] | null;
  tags: string[] | null;
  creadoPorUsuarioId: number | null;
  createdAt?: string;
  updatedAt?: string;
}

/** Cuerpo de POST /epas. */
export interface CrearEpaDto {
  nombre: string;
  tipoEpa: string;
  nombreCientifico?: string | null;
  agenteCausal?: string | null;
  severidad?: string;
  incidencia?: number;
  ultimaDeteccion?: string | null;
  cultivosAfectados?: string[] | null;
  descripcion?: string | null;
  sintomas?: string | null;
  manejoYControl?: string | null;
  mesesProbables?: number[] | null;
  temporadas?: string[] | null;
  notasEstacionalidad?: string | null;
  fotosSintomas?: string[] | null;
  fotosGenerales?: string[] | null;
  tags?: string[] | null;
}

/** Cuerpo de PATCH /epas/:id (todos los campos opcionales). */
export type ActualizarEpaDto = Partial<CrearEpaDto>;

/** Catálogo de tipos de cultivo de la wiki (GET /tipos-cultivos-wiki). */
export interface TipoCultivoWiki {
  id: number;
  nombre: string;
  descripcion: string | null;
  createdAt?: string;
  updatedAt?: string;
}

/** Catálogo de tipos de EPA de la wiki (GET /wiki-tipos-epa). */
export interface WikiTipoEpa {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipoEpaEnum: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Fila de la relación EPA ↔ tipo de cultivo (GET /epas-tipos-cultivo). */
export interface EpaTipoCultivoWiki {
  epaId: number;
  tipoCultivoWikiId: number;
}
