export const SEXOS_PERRITO = ['Macho', 'Hembra'] as const;
export type SexoPerrito = (typeof SEXOS_PERRITO)[number];

export const ESTADOS_PERRITO = ['Disponible', 'Reservado', 'Vendido'] as const;
export type EstadoPerrito = (typeof ESTADOS_PERRITO)[number];

/** "Vendido" solo lo asigna una venta. */
export const ESTADOS_PERRITO_EDITABLES = ['Disponible', 'Reservado'] as const;

export const METODOS_PAGO = ['Efectivo', 'Transferencia', 'Tarjeta'] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

/** Edad mínima de venta que exige el backend (8 semanas). */
export const EDAD_MINIMA_VENTA_SEMANAS = 8;

export interface Perrito {
  id: number;
  nombre: string;
  raza: string;
  sexo: SexoPerrito;
  fechaNacimiento: string;
  edadSemanas: number;
  edadMeses: number;
  color: string | null;
  pesoKg: number | null;
  vacunado: boolean;
  desparasitado: boolean;
  microchip: string | null;
  precio: number;
  estado: EstadoPerrito;
  descripcion: string | null;
  creadoEn: string;
  actualizadoEn: string;
}

export interface GuardarPerritoDto {
  nombre: string;
  raza: string;
  sexo: SexoPerrito;
  fechaNacimiento: string;
  precio: number;
  color?: string;
  pesoKg?: number;
  vacunado?: boolean;
  desparasitado?: boolean;
  microchip?: string;
  estado?: (typeof ESTADOS_PERRITO_EDITABLES)[number];
  descripcion?: string;
}

export interface VentaPerrito {
  id: number;
  perritoId: number;
  perrito: { id: number; nombre: string; raza: string } | null;
  comprador: {
    nombre: string;
    documento: string;
    telefono: string | null;
    correo: string | null;
  };
  precioVenta: number;
  metodoPago: MetodoPago;
  observaciones: string | null;
  fechaVenta: string;
  usuarioId: number;
  estado: 'Completada' | 'Anulada';
  motivoAnulacion: string | null;
  anuladaPorUsuarioId: number | null;
  fechaAnulacion: string | null;
}

export interface VenderPerritoDto {
  perritoId: number;
  compradorNombre: string;
  compradorDocumento: string;
  compradorTelefono?: string;
  compradorCorreo?: string;
  precioVenta?: number;
  metodoPago: MetodoPago;
  observaciones?: string;
}
