import type {
  CatalogoAgroVision,
  FichaAgroVision,
  ReglaZonaAgroVision,
  TipoFichaAgroVision,
} from './agroVisionTypes';

/**
 * Base de la API publica de AgroVision.
 *
 * - Si VITE_AGROVISION_URL esta definida, se usa tal cual (debe incluir
 *   /api/public/v1, p. ej. https://agrovision.sbs/api/public/v1 o un
 *   proxy inverso equivalente en produccion).
 * - En desarrollo/preview, por defecto se usa el proxy de Vite
 *   (/agrovision -> https://agrovision.sbs), asi el navegador ve todo
 *   en el mismo origen y no depende del CORS externo.
 * - En produccion sin VITE_AGROVISION_URL no hay base utilizable: las
 *   funciones lanzan un error claro en lugar de reutilizar rutas
 *   relativas de la API local.
 */
function baseAgroVision(): string {
  const configurada = (import.meta.env.VITE_AGROVISION_URL ?? '').replace(
    /\/+$/,
    '',
  );
  if (configurada) return configurada;
  if (import.meta.env.DEV) return '/agrovision/api/public/v1';
  return '';
}

function exigirBase(): string {
  const base = baseAgroVision();
  if (!base) {
    throw new ErrorAgroVision(
      0,
      'AgroVision no esta configurado en este despliegue. Define VITE_AGROVISION_URL con la base publica (incluyendo /api/public/v1) e intentalo de nuevo.',
    );
  }
  return base;
}

/** Error legible de AgroVisión (429 = cupo por IP agotado). */
export class ErrorAgroVision extends Error {
  readonly estado: number;

  constructor(estado: number, mensaje: string) {
    super(mensaje);
    this.estado = estado;
  }
}

/**
 * Caché en memoria de las respuestas: la guía pide «pedir los datos una
 * vez y guardarlos» porque el cupo de 300 req/min es por IP compartida
 * (mismo Wi-Fi). El catálogo dura toda la navegación; cada ficha y cada
 * regla de zona se guardan por clave.
 */
const cacheCatalogo = new Map<string, CatalogoAgroVision>();
const cacheFicha = new Map<string, FichaAgroVision>();
const cacheRegla = new Map<string, ReglaZonaAgroVision | null>();

async function pedir<T>(
  ruta: string,
  porDefecto: string,
): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(ruta, {
      headers: { Accept: 'application/json' },
    });
  } catch {
    throw new ErrorAgroVision(
      0,
      'No se pudo contactar a AgroVisión. Revisa tu conexión e inténtalo de nuevo.',
    );
  }

  if (respuesta.status === 429) {
    throw new ErrorAgroVision(
      429,
      'AgroVisión alcanzó su límite de 300 peticiones por minuto (compartido por IP). Espera un momento y reintenta.',
    );
  }
  if (!respuesta.ok) {
    throw new ErrorAgroVision(
      respuesta.status,
      `AgroVisión respondió ${respuesta.status}. ${porDefecto}`,
    );
  }
  // Si la ruta no llega a la API (p. ej. un proxy devuelve index.html),
  // la respuesta es HTML y .json() lanzaria JSON.parse sin explicacion.
  const tipoContenido = respuesta.headers.get('content-type') ?? '';
  if (!tipoContenido.includes('application/json')) {
    throw new ErrorAgroVision(
      respuesta.status,
      'AgroVisión no devolvió JSON (la ruta llegó a una página HTML). Revisa la configuración de VITE_AGROVISION_URL o del proxy de Vite.',
    );
  }
  try {
    return (await respuesta.json()) as T;
  } catch {
    throw new ErrorAgroVision(
      respuesta.status,
      'AgroVisión no devolvió JSON válido. Inténtalo de nuevo en un momento.',
    );
  }
}

/**
 * GET /catalog con filtros opcionales `tipo` y `q`.
 * Sin filtros devuelve el catálogo completo (17 fichas) en una sola
 * petición; se cachea por combinación de filtros.
 */
export async function obtenerCatalogoAgroVision(
  tipo?: TipoFichaAgroVision | '',
  q?: string,
): Promise<CatalogoAgroVision> {
  const clave = `${tipo ?? ''}|${(q ?? '').trim().toLowerCase()}`;
  const guardado = cacheCatalogo.get(clave);
  if (guardado) return guardado;

  const parametros = new URLSearchParams();
  if (tipo) parametros.set('tipo', tipo);
  if (q?.trim()) parametros.set('q', q.trim());
  const consulta = parametros.toString();
  const base = exigirBase();
  const ruta = `${base}/catalog${consulta ? `?${consulta}` : ''}`;

  const datos = await pedir<CatalogoAgroVision>(
    ruta,
    'No se pudo cargar el catálogo externo.',
  );
  const catalogo: CatalogoAgroVision = {
    total: datos.total ?? datos.fichas?.length ?? 0,
    fichas: datos.fichas ?? [],
  };
  cacheCatalogo.set(clave, catalogo);
  return catalogo;
}

/** GET /catalog/{id} — acepta el UUID o la clave («Enfermedad_Roya»). */
export async function obtenerFichaAgroVision(
  idOClave: string,
): Promise<FichaAgroVision> {
  const guardada = cacheFicha.get(idOClave);
  if (guardada) return guardada;

  const base = exigirBase();
  const ficha = await pedir<FichaAgroVision>(
    `${base}/catalog/${encodeURIComponent(idOClave)}`,
    'No se pudo cargar la ficha externa.',
  );
  cacheFicha.set(idOClave, ficha);
  cacheFicha.set(ficha.clave, ficha);
  return ficha;
}

/**
 * GET /zone-rules?tipo=… — regla activa de una enfermedad/plaga.
 *
 * Devuelve null cuando AgroVisión no tiene regla para ese tipo: la API
 * responde 204 sin cuerpo (no es un error).
 */
export async function obtenerReglaZonaAgroVision(
  tipo: string,
): Promise<ReglaZonaAgroVision | null> {
  const clave = tipo.trim().toLowerCase();
  if (cacheRegla.has(clave)) return cacheRegla.get(clave) ?? null;

  const base = exigirBase();
  const ruta = `${base}/zone-rules?tipo=${encodeURIComponent(clave)}`;
  let respuesta: Response;
  try {
    respuesta = await fetch(ruta, { headers: { Accept: 'application/json' } });
  } catch {
    throw new ErrorAgroVision(
      0,
      'No se pudo contactar a AgroVisión. Revisa tu conexión e inténtalo de nuevo.',
    );
  }

  let regla: ReglaZonaAgroVision | null;
  if (respuesta.status === 204) {
    regla = null;
  } else if (respuesta.status === 429) {
    throw new ErrorAgroVision(
      429,
      'AgroVisión alcanzó su límite de peticiones por minuto (compartido por IP). Espera un momento y reintenta.',
    );
  } else if (!respuesta.ok) {
    throw new ErrorAgroVision(
      respuesta.status,
      `AgroVisión respondió ${respuesta.status}. No se pudo cargar la regla de zona.`,
    );
  } else if (!(respuesta.headers.get('content-type') ?? '').includes('application/json')) {
    throw new ErrorAgroVision(
      respuesta.status,
      'AgroVisión no devolvió JSON para la regla de zona (la ruta llegó a una página HTML). Revisa VITE_AGROVISION_URL o el proxy de Vite.',
    );
  } else {
    try {
      regla = (await respuesta.json()) as ReglaZonaAgroVision;
    } catch {
      throw new ErrorAgroVision(
        respuesta.status,
        'AgroVisión no devolvió JSON válido para la regla de zona. Inténtalo de nuevo en un momento.',
      );
    }
  }

  cacheRegla.set(clave, regla);
  return regla;
}
