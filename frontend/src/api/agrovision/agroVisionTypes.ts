/**
 * Tipos de la API pública de AgroVisión (SENA).
 *
 * Fuente externa de solo lectura:
 *   Base:      https://agrovision.sbs/api/public/v1
 *   Docs:      https://agrovision.sbs/docs
 *   OpenAPI:   https://agrovision.sbs/openapi.json
 *   Límite:    300 peticiones/min por IP en /catalog (60 en /zone-rules).
 *   Sin clave.
 *
 * No sustituye a los cuatro módulos locales de la wiki
 * (/epas, /tipos-cultivos-wiki, /wiki-tipos-epa, /epas-tipos-cultivo):
 * las fichas de AgroVisión se muestran como referencia externa y solo
 * llegan a ser editables si el usuario decide importarlas como un
 * registro EPA local.
 */

/** Tipos de ficha que acepta el parámetro `tipo` de AgroVisión. */
export const TIPOS_FICHA_AGROVISION = [
  'enfermedad',
  'plaga',
  'deficiencia',
  'sano',
] as const;

export type TipoFichaAgroVision = (typeof TIPOS_FICHA_AGROVISION)[number];

/** Una ficha del catálogo de AgroVisión (GET /catalog y /catalog/{id}). */
export interface FichaAgroVision {
  /** UUID de la ficha. */
  id: string;
  /** Identificador estable y legible, ej. «Enfermedad_Roya». */
  clave: string;
  nombreComun: string;
  nombreCientifico: string | null;
  sinonimos: string[];
  tipo: TipoFichaAgroVision;
  /** Cultivo al que aplica la ficha, ej. «cafe». */
  cultivo: string;
  descripcion: string;
  sintomas: string;
  organosAfectados: string[];
  hospederos: string[];
  fotoUrl: string | null;
  /** true solo si un agrónomo revisó y firmó la ficha. */
  avalada: boolean;
  /** Solo con texto si `avalada` es true. */
  medidasContencion: string | null;
  /** Solo con texto si `avalada` es true. */
  protocoloQuimico: string | null;
  modelo: {
    clase: string;
    desdeVersion: string;
  } | null;
}

/** Respuesta de GET /catalog. */
export interface CatalogoAgroVision {
  total: number;
  fichas: FichaAgroVision[];
}

/** Fila de la regla de zona de vigilancia (GET /zone-rules). */
export interface FilaReglaZona {
  orden: number;
  sevMax: number;
  incMax: number;
  radioMinM: number;
  radioMaxM: number;
}

/** Regla de zona de vigilancia activa de una enfermedad/plaga. */
export interface ReglaZonaAgroVision {
  tipoEnfermedad: string;
  version: number;
  /** true si la regla está calibrada con datos de campo. */
  calibrada: boolean;
  filas: FilaReglaZona[];
}

/** Cita obligatoria de la fuente (según la guía de uso de AgroVisión). */
export const FUENTE_AGROVISION =
  'AgroVisión — SENA, Análisis y Desarrollo de Software, ficha 3225853';

/**
 * Etiqueta legible del tipo de ficha de AgroVisión. «sano» no tiene
 * equivalente en la wiki local (que exige ENFERMEDAD, PLAGA, ARVENSE o
 * DEFICIENCIA); por eso no se puede importar como EPA.
 */
export const ETIQUETA_TIPO_FICHA: Record<TipoFichaAgroVision, string> = {
  enfermedad: 'Enfermedad',
  plaga: 'Plaga',
  deficiencia: 'Deficiencia',
  sano: 'Hoja sana',
};

/** Equivalencia entre el tipo de ficha externa y el `tipoEpa` local. */
export const TIPO_EPA_DESDE_FICHA: Partial<
  Record<TipoFichaAgroVision, string>
> = {
  enfermedad: 'ENFERMEDAD',
  plaga: 'PLAGA',
  deficiencia: 'DEFICIENCIA',
};
