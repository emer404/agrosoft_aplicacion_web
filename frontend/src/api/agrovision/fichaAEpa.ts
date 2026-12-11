import type { CrearEpaDto } from '../wiki_agronomica/wikiAgronomicaTypes';
import {
  FUENTE_AGROVISION,
  TIPO_EPA_DESDE_FICHA,
  type FichaAgroVision,
} from './agroVisionTypes';

/** Nombre legible del cultivo de AgroVisión («cafe» → «Café»). */
const NOMBRE_CULTIVO: Record<string, string> = {
  cafe: 'Café',
};

/**
 * Convierte una ficha de AgroVisión en un borrador de EPA local.
 *
 * La ficha externa queda como referencia: lo que se crea en Agrosoft es
 * un registro propio y editable (se puede ajustar o borrar sin tocar a
 * AgroVisión). Por eso la procedencia va en la descripción y el manejo,
 * en lugar de inventar campos que AgroVisión no tiene:
 *
 * - severidad e incidencia no vienen en la ficha → MEDIA y 0, para que
 *   el usuario los ajuste al guardarlos en su wiki;
 * - agente causal, meses y temporadas no vienen → quedan vacíos;
 * - `medidasContencion` y `protocoloQuimico` de AgroVisión solo traen
 *   texto en fichas avaladas; si no están avaladas, esa información no
 *   se copia a la wiki local.
 *
 * Devuelve null si la ficha no tiene equivalente local (tipo «sano»).
 */
export function fichaAEpaBorrador(ficha: FichaAgroVision): CrearEpaDto | null {
  const tipoEpa = TIPO_EPA_DESDE_FICHA[ficha.tipo];
  if (!tipoEpa) return null;

  const cultivo =
    NOMBRE_CULTIVO[ficha.cultivo?.toLowerCase()] ?? ficha.cultivo;

  const manejo = [
    ficha.avalada ? ficha.medidasContencion : null,
    ficha.avalada ? ficha.protocoloQuimico : null,
  ]
    .filter(Boolean)
    .join('\n\n');

  const sinonimos = (ficha.sinonimos ?? []).filter(Boolean);
  const tags = [
    'AgroVisión',
    ficha.clave,
    ...(ficha.modelo?.clase ? [ficha.modelo.clase] : []),
    ...sinonimos.slice(0, 5),
  ];

  return {
    nombre: ficha.nombreComun,
    tipoEpa,
    nombreCientifico: ficha.nombreCientifico || null,
    agenteCausal: null,
    severidad: 'MEDIA',
    incidencia: 0,
    ultimaDeteccion: null,
    cultivosAfectados: cultivo ? [cultivo] : [],
    descripcion: [
      ficha.descripcion?.trim(),
      `Fuente externa: ${FUENTE_AGROVISION}. Ficha «${ficha.clave}»${
        ficha.avalada
          ? ', revisada por un agrónomo.'
          : '; no revisada por un agrónomo (información de apoyo).'
      }`,
    ]
      .filter(Boolean)
      .join('\n\n'),
    sintomas: ficha.sintomas?.trim() || null,
    manejoYControl: manejo || null,
    mesesProbables: null,
    temporadas: [],
    notasEstacionalidad: null,
    fotosSintomas: ficha.fotoUrl ? [ficha.fotoUrl] : [],
    fotosGenerales: [],
    tags,
  };
}
