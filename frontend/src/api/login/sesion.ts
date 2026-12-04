import api from '../axiosConfig';
import type { LoginResponse, UsuarioSesion } from './loginTypes';

const USUARIO_KEY = 'agrosoft_usuario';
// Clave usada por versiones anteriores que guardaban el JWT en localStorage.
const TOKEN_LEGACY_KEY = 'agrosoft_token';

/**
 * Sesión del frontend.
 *
 * El JWT vive en una cookie HttpOnly emitida por el backend: este módulo
 * nunca guarda ni lee el token. Solo queda el perfil público del usuario, que
 * no sirve para autenticarse.
 *
 * Con «Recordarme» el perfil se guarda en localStorage para que sobreviva al
 * cierre del navegador, igual que la cookie persistente del backend. Sin
 * marcar, se usa sessionStorage: al cerrar la pestaña se olvida la sesión y
 * no se muestra la app como autenticada sin cookie válida.
 */
export const guardarSesion = ({ usuario }: LoginResponse, recordarme = false) => {
  [localStorage, sessionStorage].forEach((almacen) => {
    almacen.removeItem(USUARIO_KEY);
    almacen.removeItem(TOKEN_LEGACY_KEY);
  });

  const almacen = recordarme ? localStorage : sessionStorage;
  almacen.setItem(USUARIO_KEY, JSON.stringify(usuario));
};

export const obtenerUsuario = (): UsuarioSesion | null => {
  const guardado =
    localStorage.getItem(USUARIO_KEY) ?? sessionStorage.getItem(USUARIO_KEY);
  if (!guardado) return null;

  try {
    return JSON.parse(guardado) as UsuarioSesion;
  } catch {
    return null;
  }
};

export const cerrarSesion = async () => {
  try {
    await api.post('/login/logout');
  } catch {
    // Si el backend no responde, igual se limpia la sesión local.
  } finally {
    [localStorage, sessionStorage].forEach((almacen) => {
      almacen.removeItem(USUARIO_KEY);
      almacen.removeItem(TOKEN_LEGACY_KEY);
    });
  }
};
