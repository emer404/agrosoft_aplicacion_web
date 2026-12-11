import axios, { AxiosError } from 'axios';

import { haySesionGuardada, limpiarSesionLocal } from './login/sesionAlmacen';

/**
 * Instancia global de Axios para Agrosoft.
 *
 * `withCredentials` permite que el navegador envíe y reciba la cookie
 * HttpOnly de sesión, que es la única portadora del JWT.
 *
 * La URL base se puede cambiar con VITE_API_URL (frontend/.env.local). Si no
 * está definida se usa http://localhost:3000, la dirección compartida del
 * backend en desarrollo.
 */
const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(
    /\/+$/,
    '',
  ),
  timeout: 10_000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

/**
 * Rutas donde un 401 es una respuesta normal (credenciales o código
 * incorrectos) y no una sesión caducada, así que no deben redirigir.
 */
const RUTAS_PUBLICAS_DE_AUTH = [
  '/login',
  '/email-codes',
  '/usuarios/restablecer-password',
];

const esRutaDeAutenticacion = (url = ''): boolean =>
  RUTAS_PUBLICAS_DE_AUTH.some(
    (ruta) => url === ruta || url.startsWith(`${ruta}/`),
  );

/**
 * La cookie JWT es HttpOnly y puede caducar sin que el perfil guardado lo
 * sepa. Cuando el backend responde 401 en una ruta protegida, se limpia el
 * perfil local y se vuelve al login en lugar de dejar al usuario dentro de
 * una app donde todas las peticiones fallan.
 */
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error: AxiosError) => {
    const url = error.config?.url ?? '';

    if (
      error.response?.status === 401 &&
      !esRutaDeAutenticacion(url) &&
      haySesionGuardada()
    ) {
      limpiarSesionLocal();
      if (window.location.hash !== '#login') {
        window.location.hash = 'login';
      }
    }

    return Promise.reject(error);
  },
);

export default api;
