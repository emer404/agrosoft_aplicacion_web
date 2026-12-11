import type { Tono } from '../agro/utilidades';
import type { EstadoPerrito } from '../../api/perritos/perritosTypes';

/** 850000 → "$ 850.000" (pesos colombianos). */
export const precioCop = (valor: number): string =>
  `$ ${Number(valor).toLocaleString('es-CO', { maximumFractionDigits: 2 })}`;

/** Edad legible: "10 semanas" (hasta las 16), "5 meses", "1 año y 2 meses". */
export function edadTexto(semanas: number, meses: number): string {
  if (semanas < 16) return `${semanas} ${semanas === 1 ? 'semana' : 'semanas'}`;
  if (meses < 12) return `${meses} meses`;
  const anios = Math.floor(meses / 12);
  const resto = meses % 12;
  const textoAnios = `${anios} ${anios === 1 ? 'año' : 'años'}`;
  return resto ? `${textoAnios} y ${resto} ${resto === 1 ? 'mes' : 'meses'}` : textoAnios;
}

/** Fecha de hoy (YYYY-MM-DD) en hora de Colombia, igual que el backend. */
export const hoyColombia = (): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

export const TONO_ESTADO_PERRITO: Record<EstadoPerrito, Tono> = {
  Disponible: 'verde',
  Reservado: 'ambar',
  Vendido: 'gris',
};

/** "2026-12-11T15:20:00Z" → "11 dic 2026, 10:20 a. m." en hora de Colombia. */
export const fechaHoraColombia = (iso: string | null): string =>
  iso
    ? new Date(iso).toLocaleString('es-CO', {
        timeZone: 'America/Bogota',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';
