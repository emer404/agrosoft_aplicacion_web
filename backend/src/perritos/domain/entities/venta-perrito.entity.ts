import { ConflictoError } from '../../../shared/domain/errors/domain.error';

export const METODOS_PAGO_PERRITO = [
  'Efectivo',
  'Transferencia',
  'Tarjeta',
] as const;
export type MetodoPagoPerrito = (typeof METODOS_PAGO_PERRITO)[number];

export const ESTADOS_VENTA_PERRITO = ['Completada', 'Anulada'] as const;
export type EstadoVentaPerrito = (typeof ESTADOS_VENTA_PERRITO)[number];

export interface CompradorPerrito {
  nombre: string;
  documento: string;
  telefono?: string | null;
  correo?: string | null;
}

export class VentaPerrito {
  id?: number;
  perritoId!: number;
  /** Resumen del perrito vendido (solo lectura). */
  perrito?: { id: number; nombre: string; raza: string } | null;
  comprador!: CompradorPerrito;
  precioVenta!: number;
  metodoPago!: MetodoPagoPerrito;
  observaciones?: string | null;
  fechaVenta?: Date;
  usuarioId!: number;
  estado!: EstadoVentaPerrito;
  motivoAnulacion?: string | null;
  anuladaPorUsuarioId?: number | null;
  fechaAnulacion?: Date | null;

  constructor(data: Partial<VentaPerrito>) {
    Object.assign(this, data);
  }

  /** Marca la venta como anulada (solo si sigue vigente). */
  anular(motivo: string, usuarioId: number, fecha = new Date()): void {
    if (this.estado === 'Anulada') {
      throw new ConflictoError(`La venta ${this.id} ya está anulada`);
    }
    this.estado = 'Anulada';
    this.motivoAnulacion = motivo;
    this.anuladaPorUsuarioId = usuarioId;
    this.fechaAnulacion = fecha;
  }
}
