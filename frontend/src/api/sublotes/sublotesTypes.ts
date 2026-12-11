export interface Sublote {
  id: number;
  nombre: string;
  loteId: number;
  areaHa: number;
  fechaSiembra: string | null;
  responsable: string | null;
  estado: string;
  cultivo: string | null;
}

export type CrearSubloteDto = Omit<Sublote, 'id' | 'cultivo'>;
export type ActualizarSubloteDto = Partial<CrearSubloteDto>;

export const ESTADOS_SUBLOTE = ['Activo', 'Inactivo'] as const;
