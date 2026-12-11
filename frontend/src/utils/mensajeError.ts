import { isAxiosError } from 'axios'

/** Mensaje usado cuando la petición ni siquiera llegó al servidor. */
export const MENSAJE_CONEXION =
  'No se pudo conectar con el servidor. Intenta de nuevo.'

/**
 * Mensaje legible de un error de la API.
 *
 * Centraliza el patrón que estaba repetido en las pantallas de acceso:
 * - `data.message` puede ser un string o un array (class-validator).
 * - Varios mensajes se unen con «. ».
 * - Si el servidor responde sin mensaje, se usa `fallback`.
 * - Si no hubo respuesta (red caída), se usa el mensaje de conexión.
 */
export const mensajeError = (
  err: unknown,
  fallback: string = 'Ocurrió un error. Intenta de nuevo.',
): string => {
  if (!isAxiosError(err) || !err.response) {
    return MENSAJE_CONEXION
  }

  const mensaje = (err.response.data as { message?: string | string[] })
    ?.message

  if (Array.isArray(mensaje)) {
    return mensaje.filter(Boolean).join('. ') || fallback
  }

  return typeof mensaje === 'string' && mensaje.trim() ? mensaje : fallback
}
