/**
 * Cultivo. Mismos datos que el formulario "Nuevo cultivo" de la app de escritorio:
 * nombre, tipo, variedad, lote, sublote, área sembrada, fecha de siembra,
 * fecha estimada de cosecha (fechaFinalizacion), cantidad sembrada, responsable,
 * estado y observaciones (descripcion).
 */
export class Cultivo {
  id?: number;
  nombreCultivo!: string;
  tipoCultivo!: string;
  variedad?: string | null;
  loteId!: number;
  subloteId?: number | null;
  areaSembrada?: number | null;
  fechaSiembra?: string | null;
  fechaFinalizacion?: string | null; // fecha estimada de cosecha
  cantidadSembrada?: number | null;
  responsable?: string | null;
  estado!: string;
  descripcion?: string | null; // observaciones

  // Otros datos que ya existían (opcionales)
  imgCultivo?: string | null;
  costoTotal?: number | null;

  // Solo lectura: nombres para mostrar en la tabla
  loteNombre?: string | null;
  subloteNombre?: string | null;
  /** El lote fue eliminado: el cultivo se conserva como historial. */
  loteEliminado?: boolean;
  /** El sublote fue eliminado: el cultivo se conserva como historial. */
  subloteEliminado?: boolean;

  constructor(data: Partial<Cultivo>) {
    Object.assign(this, data);
  }
}

export const ESTADOS_CULTIVO = [
  'Sembrado',
  'En crecimiento',
  'En tratamiento',
  'Listo para cosecha',
  'Cosechado',
];
