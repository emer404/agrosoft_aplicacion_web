import axios from 'axios';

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

export default api;
