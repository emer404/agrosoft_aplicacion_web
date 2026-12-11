import api from '../axiosConfig';
import type { LoginResponse, UsuarioSesion } from './loginTypes';
import {
  USUARIO_KEY,
  leerUsuarioGuardado,
  limpiarSesionLocal,
  notificarCambioSesion,
} from './sesionAlmacen';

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
  limpiarSesionLocal();

  const almacen = recordarme ? localStorage : sessionStorage;
  almacen.setItem(USUARIO_KEY, JSON.stringify(usuario));
  notificarCambioSesion();
};

/** Lectura puntual del perfil guardado. Para pintarlo, usa `useUsuarioSesion`. */
export const obtenerUsuario = (): UsuarioSesion | null => leerUsuarioGuardado();

/**
 * Refresca el perfil guardado después de editarlo en la pantalla de perfil.
 *
 * Solo reescribe el almacén que ya tenía la sesión (localStorage con
 * «Recordarme», sessionStorage sin él), así que no cambia su duración.
 */
export const actualizarSesionGuardada = (usuario: UsuarioSesion) => {
  let actualizado = false;
  [localStorage, sessionStorage].forEach((almacen) => {
    if (almacen.getItem(USUARIO_KEY)) {
      almacen.setItem(USUARIO_KEY, JSON.stringify(usuario));
      actualizado = true;
    }
  });

  if (actualizado) notificarCambioSesion();
};

export const cerrarSesion = async () => {
  try {
    await api.post('/login/logout');
  } catch {
    // Si el backend no responde, igual se limpia la sesión local.
  } finally {
    limpiarSesionLocal();
  }
};
