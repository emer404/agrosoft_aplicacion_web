export { ESTADOS_LOTE } from '../../api/lotes/lotesTypes';
export { ESTADOS_SUBLOTE } from '../../api/sublotes/sublotesTypes';

export function hectareas(valor: number | string | null | undefined): string {
  const n = Number(valor ?? 0);
  return `${n.toFixed(1)} ha`;
}
