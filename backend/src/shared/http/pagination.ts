/**
 * Envuelve una lista en el formato paginado que consume el frontend:
 * { data, total, page, limit, totalPages }.
 * La paginación se hace en memoria sobre el resultado del caso de uso;
 * suficiente para el volumen actual de actividades.
 */
export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function paginar<T>(
  items: T[],
  pageParam?: string,
  limitParam?: string,
): PaginatedResult<T> {
  const page = Math.max(1, parseInt(pageParam ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(limitParam ?? '20', 10) || 20));
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    total: items.length,
    page,
    limit,
    totalPages: Math.ceil(items.length / limit),
  };
}
