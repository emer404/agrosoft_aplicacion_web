/**
 * Sublote (subdivisión de un lote). Mismos datos que en la app de escritorio:
 * nombre, área (ha), cultivo, fecha de siembra, responsable y estado.
 * "cultivo" se calcula con los cultivos que están sembrados en el sublote.
 */
export class Sublote {
  id?: number;
  nombre!: string;
  loteId!: number;
  areaHa!: number;
  fechaSiembra?: string | null;
  responsable?: string | null;
  estado!: string;

  /** Solo lectura: nombre del cultivo sembrado ("Sin cultivo" si no hay). */
  cultivo?: string;

  // Datos geográficos y extra (opcionales)
  areaM2?: number | null;
  geom?: string | null;
  centroide?: string | null;
  descripcion?: string | null;

  constructor(data: Partial<Sublote>) {
    Object.assign(this, data);
  }
}

export const ESTADOS_SUBLOTE = ['Activo', 'Inactivo'];
