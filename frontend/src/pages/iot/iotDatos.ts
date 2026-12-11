/* ── Tipos y datos de ejemplo del módulo IoT / Sensores ─────
   El backend todavía no expone endpoints de sensores, así que la pantalla
   trabaja con datos locales, igual que Fitosanidad. */

export type EstadoSensor = 'Activo' | 'Inactivo' | 'Sin conexión';
export type SeveridadAlerta = 'Alta' | 'Media' | 'Baja';
export type ClaveIcono = 'temperatura' | 'suelo' | 'ph' | 'ambiental' | 'presion';

export interface TipoSensor {
  id: string;
  nombre: string;
  unidad: string;
  minimo: number;
  maximo: number;
  icono: ClaveIcono;
}

export interface Sensor {
  id: string;
  /** Código del nodo en campo: TEMP-001, HUM-002... */
  codigo: string;
  nombre: string;
  tipoId: string;
  /** Lote o punto de la finca donde está instalado. */
  ubicacion: string;
  estado: EstadoSensor;
  /** Porcentaje de carga (0-100). */
  bateria: number;
  /** Rango de medición configurado para este sensor. */
  rangoMin: number;
  rangoMax: number;
  valorActual: number | null;
  /** Texto relativo de la última transmisión: "hace 4 min", "ayer 16:30". */
  actualizado: string;
  /** Nota del pie cuando el sensor no está midiendo (pausa, mantenimiento...). */
  nota?: string;
}

export interface Lectura {
  id: string;
  sensorId: string;
  valor: number;
  /** Fecha y hora de la medición: YYYY-MM-DD HH:mm. */
  fecha: string;
}

export interface Alerta {
  id: string;
  sensorId: string;
  mensaje: string;
  severidad: SeveridadAlerta;
  fecha: string;
  atendida: boolean;
}

export const ESTADOS_SENSOR: EstadoSensor[] = ['Activo', 'Inactivo', 'Sin conexión'];

export const TIPOS_INICIALES: TipoSensor[] = [
  {
    id: 't1',
    nombre: 'Temperatura',
    unidad: '°C',
    minimo: 15,
    maximo: 35,
    icono: 'temperatura',
  },
  {
    id: 't2',
    nombre: 'Humedad del suelo',
    unidad: '%',
    minimo: 35,
    maximo: 80,
    icono: 'suelo',
  },
  {
    id: 't3',
    nombre: 'pH del suelo',
    unidad: 'pH',
    minimo: 5.5,
    maximo: 7.2,
    icono: 'ph',
  },
  {
    id: 't4',
    nombre: 'Humedad ambiental',
    unidad: '%',
    minimo: 30,
    maximo: 95,
    icono: 'ambiental',
  },
  {
    id: 't5',
    nombre: 'Presión',
    unidad: 'hPa',
    minimo: 950,
    maximo: 1050,
    icono: 'presion',
  },
];

export const SENSORES_INICIALES: Sensor[] = [
  {
    id: 's1',
    codigo: 'TEMP-001',
    nombre: 'Temperatura Lote Norte',
    tipoId: 't1',
    ubicacion: 'Lote Norte · Sublote A',
    estado: 'Activo',
    bateria: 87,
    rangoMin: 15,
    rangoMax: 32,
    valorActual: 22.4,
    actualizado: 'hace 4 min',
  },
  {
    id: 's2',
    codigo: 'HUM-001',
    nombre: 'Humedad de suelo Sur',
    tipoId: 't2',
    ubicacion: 'Lote Sur · Sublote B',
    estado: 'Activo',
    bateria: 74,
    rangoMin: 35,
    rangoMax: 80,
    valorActual: 68,
    actualizado: 'hace 6 min',
  },
  {
    id: 's3',
    codigo: 'PH-001',
    nombre: 'Sonda de pH suelo central',
    tipoId: 't3',
    ubicacion: 'Lote Principal · Sublote C',
    estado: 'Activo',
    bateria: 91,
    rangoMin: 5.5,
    rangoMax: 7.2,
    valorActual: 6.2,
    actualizado: 'hace 23 min',
  },
  {
    id: 's4',
    codigo: 'HUM-002',
    nombre: 'Humedad suelo ladera Norte',
    tipoId: 't2',
    ubicacion: 'Lote Norte · Sublote D',
    estado: 'Activo',
    bateria: 63,
    rangoMin: 35,
    rangoMax: 80,
    valorActual: 24,
    actualizado: 'hace 8 min',
  },
  {
    id: 's5',
    codigo: 'TEMP-002',
    nombre: 'Temperatura Invernadero 1',
    tipoId: 't1',
    ubicacion: 'Invernadero 1 · Sector A',
    estado: 'Sin conexión',
    bateria: 18,
    rangoMin: 15,
    rangoMax: 32,
    valorActual: null,
    actualizado: 'ayer 16:30',
  },
  {
    id: 's6',
    codigo: 'AMB-001',
    nombre: 'Humedad ambiental reserva Sur',
    tipoId: 't4',
    ubicacion: 'Lote Sur · Sublote E',
    estado: 'Inactivo',
    bateria: 55,
    rangoMin: 40,
    rangoMax: 88,
    valorActual: 71,
    actualizado: 'hace 2 días',
    nota: 'Pausado por fin de cosecha',
  },
];

export const LECTURAS_INICIALES: Lectura[] = [
  { id: 'l1', sensorId: 's1', valor: 22.4, fecha: '2026-12-10 09:42' },
  { id: 'l2', sensorId: 's2', valor: 68, fecha: '2026-12-10 09:40' },
  { id: 'l3', sensorId: 's4', valor: 24, fecha: '2026-12-10 09:38' },
  { id: 'l4', sensorId: 's3', valor: 6.2, fecha: '2026-12-10 09:23' },
  { id: 'l5', sensorId: 's1', valor: 21.8, fecha: '2026-12-10 08:42' },
  { id: 'l6', sensorId: 's2', valor: 67, fecha: '2026-12-10 08:40' },
  { id: 'l7', sensorId: 's6', valor: 71, fecha: '2026-12-08 17:00' },
  { id: 'l8', sensorId: 's5', valor: 19.6, fecha: '2026-12-09 16:30' },
];

export const ALERTAS_INICIALES: Alerta[] = [
  {
    id: 'a1',
    sensorId: 's5',
    mensaje: 'Sensor sin conexión desde ayer a las 16:30.',
    severidad: 'Alta',
    fecha: '2026-12-09 16:35',
    atendida: false,
  },
  {
    id: 'a2',
    sensorId: 's5',
    mensaje: 'Batería al 18 %: se recomienda reemplazarla.',
    severidad: 'Media',
    fecha: '2026-12-10 08:05',
    atendida: false,
  },
  {
    id: 'a3',
    sensorId: 's4',
    mensaje: 'Humedad del suelo en 24 % por debajo del mínimo (35 %).',
    severidad: 'Media',
    fecha: '2026-12-10 09:38',
    atendida: false,
  },
  {
    id: 'a4',
    sensorId: 's2',
    mensaje: 'Humedad del suelo en 31 % por debajo del mínimo (35 %).',
    severidad: 'Media',
    fecha: '2026-12-09 18:20',
    atendida: true,
  },
];

/** ¿La lectura actual está dentro del rango configurado? */
export const fueraDeRango = (sensor: Sensor) =>
  sensor.valorActual !== null &&
  (sensor.valorActual < sensor.rangoMin || sensor.valorActual > sensor.rangoMax);
