/**
 * Lote de terreno. Tiene los mismos datos que el módulo de Lotes de la app de
 * escritorio: nombre, ubicación, área (ha), responsable y estado.
 * geom / centroide / areaM2 / descripcion se conservan para el mapa (opcionales).
 */
export class Lote {
  id?: number;
  nombre!: string;
  ubicacion?: string | null;
  areaHa!: number;
  responsable?: string | null;
  estado!: string;

  // Datos geográficos y extra (opcionales)
  areaM2?: number | null;
  geom?: string | null;
  centroide?: string | null;
  descripcion?: string | null;

  constructor(data: Partial<Lote>) {
    Object.assign(this, data);
  }
}

/** Estados permitidos (iguales a la app de escritorio). */
export const ESTADOS_LOTE = ['Activo', 'Inactivo', 'En preparación'];
