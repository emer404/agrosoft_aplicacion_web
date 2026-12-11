export interface Lote {
  id: number;
  nombre: string;
  ubicacion: string | null;
  areaHa: number;
  responsable: string | null;
  estado: string;
}

export type CrearLoteDto = Omit<Lote, 'id'>;
export type ActualizarLoteDto = Partial<CrearLoteDto>;

export const ESTADOS_LOTE = ['Activo', 'Inactivo', 'En preparación'] as const;
