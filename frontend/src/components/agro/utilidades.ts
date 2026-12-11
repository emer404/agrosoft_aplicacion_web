/** Convierte "2,5" o "2.5" en número (null si está vacío; NaN si no es válido). */
export function aNumero(texto: string | number | null | undefined): number | null {
  if (texto === null || texto === undefined || String(texto).trim() === '') {
    return null;
  }
  const n = Number(String(texto).replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

/** "2024-03-15T00:00:00.000Z" → "2024-03-15" para los campos de fecha. */
export function aFechaInput(valor: string | null | undefined): string {
  if (!valor) return '';
  return String(valor).substring(0, 10);
}

/** Números como en escritorio: 2.5 → "2.5", 3 → "3". */
export function numero(valor: number | string | null | undefined): string {
  if (valor === null || valor === undefined || valor === '') return '—';
  return Number(valor).toLocaleString('en-US', { maximumFractionDigits: 2 });
}

export function fechaIso(valor: string | null | undefined): string {
  return valor ? String(valor).substring(0, 10) : '—';
}

const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sept',
  'oct',
  'nov',
  'dic',
];

/** "15 de mar de 2024" */
export function fechaCorta(valor: string | null | undefined): string {
  if (!valor) return '—';
  const [a, m, d] = String(valor).substring(0, 10).split('-');
  return `${d} de ${MESES[Number(m) - 1]} de ${a}`;
}

export function iniciales(nombre: string | null | undefined): string {
  const partes = (nombre ?? '').split(' ').filter(Boolean);
  if (partes.length === 0) return '?';
  if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
  return (partes[0][0] + partes[1][0]).toUpperCase();
}

/** Color de la miniatura según el tipo de cultivo (igual que en escritorio). */
export function colorCultivo(tipo: string | null | undefined): string {
  switch ((tipo ?? '').trim().toLowerCase()) {
    case 'café':
    case 'cafe':
      return '#7C4A2D';
    case 'maíz':
    case 'maiz':
      return '#CA8A04';
    case 'aguacate':
      return '#4D7C0F';
    case 'tomate':
      return '#DC2626';
    case 'plátano':
    case 'platano':
      return '#A16207';
    case 'cacao':
      return '#78350F';
    default:
      return '#15803D';
  }
}

export type Tono = 'verde' | 'ambar' | 'rojo' | 'azul' | 'gris';

/** Tono de la insignia según el estado (igual que en escritorio). */
export function tonoPorEstado(estado: string | null | undefined): Tono {
  switch ((estado ?? '').trim().toLowerCase()) {
    case 'activo':
    case 'en crecimiento':
    case 'listo para cosecha':
      return 'verde';
    case 'en tratamiento':
    case 'en preparación':
    case 'en preparacion':
    case 'pendiente':
      return 'ambar';
    case 'sembrado':
      return 'azul';
    case 'alta':
      return 'rojo';
    default:
      return 'gris';
  }
}

/** Mensaje legible de un error de Axios (class-validator devuelve array). */
export function mensajeDeError(
  error: unknown,
  porDefecto = 'Ocurrió un error. Inténtalo de nuevo.',
): string {
  const respuesta = (
    error as { response?: { data?: { message?: string | string[] } } }
  )?.response;
  const mensaje = respuesta?.data?.message;
  if (Array.isArray(mensaje)) return mensaje[0] ?? porDefecto;
  return typeof mensaje === 'string' ? mensaje : porDefecto;
}
