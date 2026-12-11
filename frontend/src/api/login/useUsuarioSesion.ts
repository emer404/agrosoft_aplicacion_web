import { useSyncExternalStore } from 'react';
import type { UsuarioSesion } from './loginTypes';
import { leerUsuarioGuardado, suscribirSesion } from './sesionAlmacen';

/**
 * Perfil de la sesión actual, reactivo.
 *
 * A diferencia de `obtenerUsuario()`, este hook vuelve a leer el perfil cada
 * vez que se guarda o se cierra la sesión, así que el topbar y cualquier
 * pantalla que lo use se actualizan sin recargar la página.
 */
export const useUsuarioSesion = (): UsuarioSesion | null =>
  useSyncExternalStore(suscribirSesion, leerUsuarioGuardado);
