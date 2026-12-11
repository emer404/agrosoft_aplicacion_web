/**
 * Quita del cuerpo de la petición los campos que el cliente no puede enviar
 * (id, auditoría y valores que calcula el sistema) y los que llegan como
 * undefined, para que una actualización parcial no borre datos existentes.
 */
export function omitir<T extends object>(
  datos: T,
  protegidos: readonly string[],
): T {
  const limpio: Record<string, unknown> = {};
  for (const [clave, valor] of Object.entries(datos ?? {})) {
    if (valor === undefined || protegidos.includes(clave)) continue;
    limpio[clave] = valor;
  }
  return limpio as T;
}
