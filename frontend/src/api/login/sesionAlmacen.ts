import type { UsuarioSesion } from './loginTypes';

const USUARIO_KEY = 'agrosoft_usuario';
// Clave usada por versiones anteriores que guardaban el JWT en localStorage.
const TOKEN_LEGACY_KEY = 'agrosoft_token';
// Identificador de la conversación del asistente (n8n). Es por usuario:
// si no se borra al cerrar sesión, el siguiente usuario del mismo navegador
// hereda la memoria de la conversación del anterior.
export const CHAT_SESSION_KEY = 'agrosoft-chat-session';

/* ── Suscripción a los cambios de sesión ──────────────────────
 * localStorage/sessionStorage no avisan a React, así que los componentes que
 * muestran datos del usuario escuchan aquí para refrescarse en cuanto se
 * guarda el perfil (por ejemplo desde la pantalla de Perfil).
 */
const escuchas = new Set<() => void>();

/** Avisa a los suscriptores de que el perfil guardado cambió. */
export const notificarCambioSesion = () => {
  escuchas.forEach((escucha) => escucha());
};

export const suscribirSesion = (escucha: () => void) => {
  escuchas.add(escucha);
  return () => {
    escuchas.delete(escucha);
  };
};

// Última lectura, para que `useSyncExternalStore` reciba siempre la misma
// referencia mientras el contenido guardado no cambie.
let crudoCacheado: string | null = null;
let usuarioCacheado: UsuarioSesion | null = null;

/** Perfil guardado (localStorage con «Recordarme», sessionStorage si no). */
export const leerUsuarioGuardado = (): UsuarioSesion | null => {
  const crudo =
    localStorage.getItem(USUARIO_KEY) ?? sessionStorage.getItem(USUARIO_KEY);
  if (crudo === crudoCacheado) return usuarioCacheado;

  crudoCacheado = crudo;
  if (!crudo) {
    usuarioCacheado = null;
    return null;
  }

  try {
    usuarioCacheado = JSON.parse(crudo) as UsuarioSesion;
  } catch {
    usuarioCacheado = null;
  }
  return usuarioCacheado;
};

/**
 * Almacenamiento local del perfil de sesión.
 *
 * Vive en su propio módulo (sin importar axios) para que el interceptor de
 * respuestas pueda limpiar la sesión sin crear un ciclo de importaciones con
 * `axiosConfig`.
 */
export const limpiarSesionLocal = () => {
  [localStorage, sessionStorage].forEach((almacen) => {
    almacen.removeItem(USUARIO_KEY);
    almacen.removeItem(TOKEN_LEGACY_KEY);
    almacen.removeItem(CHAT_SESSION_KEY);
  });
  notificarCambioSesion();
};

export const haySesionGuardada = (): boolean =>
  Boolean(
    localStorage.getItem(USUARIO_KEY) ?? sessionStorage.getItem(USUARIO_KEY),
  );

export { USUARIO_KEY, TOKEN_LEGACY_KEY };
