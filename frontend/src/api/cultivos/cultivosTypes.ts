export interface Cultivo {
  id: number;
  nombreCultivo: string;
  tipoCultivo: string;
  variedad: string | null;
  loteId: number;
  subloteId: number | null;
  areaSembrada: number | null;
  fechaSiembra: string | null;
  fechaFinalizacion: string | null;
  cantidadSembrada: number | null;
  responsable: string | null;
  estado: string;
  descripcion: string | null;
  loteNombre: string | null;
  subloteNombre: string | null;
  /** El lote fue eliminado; el cultivo se conserva como historial. */
  loteEliminado: boolean;
  /** El sublote fue eliminado; el cultivo se conserva como historial. */
  subloteEliminado: boolean;
}

export type CrearCultivoDto = Omit<
  Cultivo,
  'id' | 'loteNombre' | 'subloteNombre' | 'loteEliminado' | 'subloteEliminado'
>;

export type ActualizarCultivoDto = Partial<CrearCultivoDto>;

export const ESTADOS_CULTIVO = [
  'Sembrado',
  'En crecimiento',
  'En tratamiento',
  'Listo para cosecha',
  'Cosechado',
] as const;
