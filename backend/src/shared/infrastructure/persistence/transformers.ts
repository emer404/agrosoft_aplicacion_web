import type { ValueTransformer } from 'typeorm';

/**
 * El driver pg devuelve numeric y bigint como texto para no perder precisión.
 * Estos transformadores los entregan como number al dominio y a la API
 * (los valores de AgroSoft caben sin problema en un double de JS).
 */
export const numericTransformer: ValueTransformer = {
  to: (valor?: number | null) => valor,
  from: (valor?: string | null) =>
    valor === null || valor === undefined ? valor : Number(valor),
};

export const bigintTransformer: ValueTransformer = numericTransformer;
