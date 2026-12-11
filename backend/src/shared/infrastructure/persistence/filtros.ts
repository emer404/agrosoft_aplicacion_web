/**
 * Utilidades para convertir los query params (?loteId=1&estado=ACTIVO&limite=20)
 * en condiciones seguras: solo se aceptan los campos permitidos por cada
 * repositorio y se convierten al tipo de la columna.
 */
export type TipoFiltro = 'number' | 'string' | 'boolean';

export interface Paginacion {
  take: number;
  skip: number;
}

export const LIMITE_MAXIMO = 500;

export function construirWhere(
  query: Record<string, unknown> | undefined,
  permitidos: Record<string, TipoFiltro>,
): Record<string, unknown> {
  const where: Record<string, unknown> = {};
  if (!query) return where;

  for (const [campo, tipo] of Object.entries(permitidos)) {
    const crudo = query[campo];
    if (crudo === undefined || crudo === null || crudo === '') continue;
    const texto = String(crudo);

    if (tipo === 'number') {
      const n = Number(texto);
      if (Number.isFinite(n)) where[campo] = n;
    } else if (tipo === 'boolean') {
      if (texto === 'true' || texto === 'false') where[campo] = texto === 'true';
    } else {
      where[campo] = texto;
    }
  }
  return where;
}

export function construirPaginacion(
  query: Record<string, unknown> | undefined,
): Paginacion {
  const limite = Math.min(
    Math.max(Number(query?.limite) || 100, 1),
    LIMITE_MAXIMO,
  );
  const pagina = Math.max(Number(query?.pagina) || 1, 1);
  return { take: limite, skip: (pagina - 1) * limite };
}
