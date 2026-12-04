import { useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  CalendarDays,
  CheckCircle2,
  Droplets,
  Leaf,
  Map,
  Package,
  Sprout,
  TrendingUp,
  Users,
} from 'lucide-react';
import AppShell from '../components/AppShell';

/* ── Tipos de apoyo ───────────────────────────────────────── */
type Tono = 'verde' | 'ambar' | 'rojo' | 'azul';

interface Indicador {
  etiqueta: string;
  valor: string;
  unidad?: string;
  detalle: string;
  icono: LucideIcon;
  tono: Tono;
  serie: number[];
  tendencia?: { texto: string; positiva: boolean };
}

interface Cultivo {
  nombre: string;
  hectareas: number;
  rendimiento: string;
  color: string;
}

interface Alerta {
  nombre: string;
  tipo: string;
  cultivo: string;
  severidad: 'Alta' | 'Media' | 'Baja';
  incidencia: number;
}

interface Actividad {
  titulo: string;
  modulo: string;
  responsable: string;
  fecha: string;
  estado: 'Completado' | 'En revisión' | 'Pendiente';
}

interface Tarea {
  id: string;
  texto: string;
  etiqueta: string;
}

/* ── Paleta (misma del resto de la app) ───────────────────── */
const TONOS: Record<Tono, { icono: string; fondo: string; barra: string }> = {
  verde: { icono: 'text-[#00692e]', fondo: 'bg-[#e8f5ee]', barra: '#00692e' },
  ambar: { icono: 'text-[#a16207]', fondo: 'bg-[#fef9c3]', barra: '#ca8a04' },
  rojo: { icono: 'text-[#b91c1c]', fondo: 'bg-[#fee2e2]', barra: '#dc2626' },
  azul: { icono: 'text-[#1d4ed8]', fondo: 'bg-[#eff6ff]', barra: '#2563eb' },
};

const CLASE_ESTADO: Record<Actividad['estado'], string> = {
  Completado: 'badge-estado badge-disponible',
  'En revisión': 'badge-estado badge-bajo',
  Pendiente: 'badge-estado badge-agotado',
};

const CLASE_SEVERIDAD: Record<Alerta['severidad'], string> = {
  Alta: 'badge-estado badge-agotado',
  Media: 'badge-estado badge-bajo',
  Baja: 'badge-estado badge-disponible',
};

/* ── Datos de demostración (se conectarán a la API) ───────── */
const INDICADORES: Indicador[] = [
  {
    etiqueta: 'Área sembrada',
    valor: '24.6',
    unidad: 'ha',
    detalle: '6 cultivos activos',
    icono: Sprout,
    tono: 'verde',
    serie: [8, 9, 11, 10, 13, 15, 16, 18],
    tendencia: { texto: '+4.2%', positiva: true },
  },
  {
    etiqueta: 'Lotes activos',
    valor: '12',
    unidad: 'lotes',
    detalle: '2 en preparación',
    icono: Map,
    tono: 'azul',
    serie: [7, 7, 8, 9, 9, 10, 11, 12],
    tendencia: { texto: '+2 este mes', positiva: true },
  },
  {
    etiqueta: 'Alertas fitosanitarias',
    valor: '7',
    unidad: 'activas',
    detalle: '3 de severidad alta',
    icono: Bug,
    tono: 'ambar',
    serie: [4, 6, 5, 8, 7, 9, 8, 7],
    tendencia: { texto: '-2 esta semana', positiva: true },
  },
  {
    etiqueta: 'Insumos en stock bajo',
    valor: '3',
    unidad: 'insumos',
    detalle: '1 agotado',
    icono: Package,
    tono: 'rojo',
    serie: [1, 2, 2, 3, 5, 4, 4, 3],
    tendencia: { texto: '+1 desde ayer', positiva: false },
  },
];

const CULTIVOS: Cultivo[] = [
  { nombre: 'Café', hectareas: 8.4, rendimiento: '1.9 t/ha', color: '#00692e' },
  { nombre: 'Cacao', hectareas: 5.2, rendimiento: '0.8 t/ha', color: '#0d9e31' },
  { nombre: 'Plátano', hectareas: 3.6, rendimiento: '12 t/ha', color: '#22c55e' },
  { nombre: 'Cítricos', hectareas: 3.2, rendimiento: '14 t/ha', color: '#6dd4a0' },
  { nombre: 'Maíz', hectareas: 2.8, rendimiento: '4.5 t/ha', color: '#86efac' },
  { nombre: 'Tomate', hectareas: 1.4, rendimiento: '28 t/ha', color: '#bbf7d0' },
];

const ALERTAS: Alerta[] = [
  {
    nombre: 'Roya del café',
    tipo: 'Enfermedad',
    cultivo: 'Café',
    severidad: 'Alta',
    incidencia: 22,
  },
  {
    nombre: 'Broca del café',
    tipo: 'Plaga',
    cultivo: 'Café',
    severidad: 'Alta',
    incidencia: 18,
  },
  {
    nombre: 'Coquito',
    tipo: 'Arvense',
    cultivo: 'Maíz',
    severidad: 'Alta',
    incidencia: 25,
  },
];

const ACTIVIDAD: Actividad[] = [
  {
    titulo: 'Entrada de insumos · Urea 46%',
    modulo: 'Inventario',
    responsable: 'Emer A.',
    fecha: 'Hoy, 09:12',
    estado: 'Completado',
  },
  {
    titulo: 'Registro de plaga · Roya del café',
    modulo: 'Fitosanidad',
    responsable: 'Ana M.',
    fecha: 'Hoy, 08:40',
    estado: 'En revisión',
  },
  {
    titulo: 'Salida de insumos · Glifosato 48%',
    modulo: 'Inventario',
    responsable: 'Carlos R.',
    fecha: 'Ayer, 16:05',
    estado: 'Completado',
  },
  {
    titulo: 'Nuevo lote · La Esperanza',
    modulo: 'Lotes',
    responsable: 'Emer A.',
    fecha: 'Ayer, 11:30',
    estado: 'Completado',
  },
  {
    titulo: 'Alerta de stock · Mancozeb 80%',
    modulo: 'Inventario',
    responsable: 'Sistema',
    fecha: 'Ayer, 07:00',
    estado: 'Pendiente',
  },
];

const TAREAS: Tarea[] = [
  { id: 't1', texto: 'Revisar trampas de broca en el Lote 3', etiqueta: 'Fitosanidad' },
  { id: 't2', texto: 'Aplicar fertilizante foliar en el Lote 2', etiqueta: 'Cultivos' },
  { id: 't3', texto: 'Confirmar salida de insumos de la semana', etiqueta: 'Inventario' },
  { id: 't4', texto: 'Registrar muestreo fitosanitario del cafetal', etiqueta: 'Fitosanidad' },
];

const PERIODOS = ['Hoy', 'Semana', 'Mes'] as const;

const fechaLarga = () => {
  const texto = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

/* ── Sparkline de los KPIs ────────────────────────────────── */
function Sparkline({ serie, color }: { serie: number[]; color: string }) {
  const ancho = 92;
  const alto = 30;
  const max = Math.max(...serie);
  const min = Math.min(...serie);
  const rango = max - min || 1;

  const puntos = serie
    .map((valor, i) => {
      const x = (i / (serie.length - 1)) * ancho;
      const y = alto - ((valor - min) / rango) * (alto - 4) - 2;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={ancho}
      height={alto}
      viewBox={`0 0 ${ancho} ${alto}`}
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <polyline
        points={puntos}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ── Tarjeta KPI ──────────────────────────────────────────── */
function TarjetaIndicador({ indicador }: { indicador: Indicador }) {
  const Icono = indicador.icono;
  const tono = TONOS[indicador.tono];

  return (
    <article className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-fadeIn">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${tono.fondo} ${tono.icono}`}
        >
          <Icono className="w-[19px] h-[19px]" strokeWidth={2} />
        </span>

        {indicador.tendencia && (
          <span
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold ${
              indicador.tendencia.positiva
                ? 'bg-[#dcfce7] text-[#15803d]'
                : 'bg-[#fee2e2] text-[#b91c1c]'
            }`}
          >
            {indicador.tendencia.positiva && (
              <TrendingUp className="w-3 h-3" strokeWidth={2.4} />
            )}
            {indicador.tendencia.texto}
          </span>
        )}
      </div>

      <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#64748b]">
        {indicador.etiqueta}
      </p>

      <div className="flex items-end justify-between gap-2 mt-1">
        <p className="text-[26px] leading-none font-bold text-[#1a1f2e]">
          {indicador.valor}
          {indicador.unidad && (
            <span className="ml-1 text-[12px] font-medium text-[#94a3b8]">
              {indicador.unidad}
            </span>
          )}
        </p>
        <Sparkline serie={indicador.serie} color={tono.barra} />
      </div>

      <p className="mt-3 text-[12px] text-[#94a3b8]">{indicador.detalle}</p>
    </article>
  );
}

/* ── Página ───────────────────────────────────────────────── */
function Dashboard() {
  const [periodo, setPeriodo] = useState<(typeof PERIODOS)[number]>('Hoy');
  const [completadas, setCompletadas] = useState<string[]>(['t1']);

  const totalHectareas = useMemo(
    () => CULTIVOS.reduce((total, cultivo) => total + cultivo.hectareas, 0),
    [],
  );

  const alternarTarea = (id: string) => {
    setCompletadas((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  };

  const progreso = Math.round((completadas.length / TAREAS.length) * 100);

  return (
    <AppShell placeholder="Buscar lotes, cultivos, insumos...">
      {/* Encabezado */}
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <Leaf className="w-[18px] h-[18px]" strokeWidth={2} />
            Buenos días, Emer
          </div>
          <p className="page-header-sub">
            Resumen de tu finca · {fechaLarga()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label="Periodo del resumen"
            className="flex items-center gap-1 bg-white border border-[#e8ecef] rounded-lg p-1 shadow-sm"
          >
            {PERIODOS.map((opcion) => (
              <button
                key={opcion}
                type="button"
                aria-pressed={periodo === opcion}
                onClick={() => setPeriodo(opcion)}
                    className={`px-3 py-1.5 rounded-md text-[12.5px] font-semibold transition-colors ${
                      periodo === opcion
                        ? 'bg-[#00692e] text-white shadow-sm'
                        : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1a1f2e]'
                    }`}
              >
                {opcion}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              window.location.hash = 'inventario';
            }}
          >
            Ver inventario
            <ArrowRight className="w-4 h-4" strokeWidth={2.4} />
          </button>
        </div>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {INDICADORES.map((indicador) => (
          <TarjetaIndicador key={indicador.etiqueta} indicador={indicador} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        {/* Columna principal */}
        <div className="xl:col-span-2 space-y-5">
          {/* Producción por cultivo */}
          <section className="bg-white rounded-xl border border-[#e8ecef] shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-slideUp">
            <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#e8ecef]">
              <div>
                <h2 className="text-[14px] font-bold text-[#1a1f2e]">
                  Producción por cultivo
                </h2>
                <p className="text-[12px] text-[#94a3b8] mt-0.5">
                  {totalHectareas.toFixed(1)} ha sembradas en la finca
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#64748b]">
                <CalendarDays className="w-4 h-4" strokeWidth={2} />
                Campaña 2026
              </span>
            </header>

            <div className="px-5 py-4 space-y-3.5">
              {CULTIVOS.map((cultivo) => {
                const porcentaje = (cultivo.hectareas / totalHectareas) * 100;
                return (
                  <div key={cultivo.nombre} className="flex items-center gap-3">
                    <span className="w-[74px] shrink-0 text-[13px] font-medium text-[#374151] truncate">
                      {cultivo.nombre}
                    </span>

                    <div className="flex-1 h-2.5 rounded-full bg-[#f1f5f9] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(6, porcentaje)}%`,
                          background: cultivo.color,
                        }}
                      />
                    </div>

                    <span className="w-[62px] shrink-0 text-right text-[12.5px] font-semibold text-[#1a1f2e]">
                      {cultivo.hectareas.toFixed(1)} ha
                    </span>
                    <span className="w-[62px] shrink-0 text-right text-[12px] text-[#94a3b8]">
                      {cultivo.rendimiento}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Actividad reciente */}
          <section className="tabla-card animate-slideUp">
            <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#e8ecef]">
              <div>
                <h2 className="text-[14px] font-bold text-[#1a1f2e]">
                  Actividad reciente
                </h2>
                <p className="text-[12px] text-[#94a3b8] mt-0.5">
                  Últimos movimientos registrados en la finca
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12px] text-[#64748b]">
                <Users className="w-4 h-4" strokeWidth={2} />
                3 usuarios
              </span>
            </header>

            <div className="tabla-overflow">
              <table>
                <thead>
                  <tr>
                    <th>Actividad</th>
                    <th>Módulo</th>
                    <th>Responsable</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {ACTIVIDAD.map((fila) => (
                    <tr key={fila.titulo}>
                      <td className="td-nombre">{fila.titulo}</td>
                      <td>
                        <span className="badge-cat">{fila.modulo}</span>
                      </td>
                      <td className="td-unit">{fila.responsable}</td>
                      <td className="td-unit">{fila.fecha}</td>
                      <td>
                        <span className={CLASE_ESTADO[fila.estado]}>
                          <span className="badge-dot" />
                          {fila.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Columna lateral */}
        <div className="space-y-5">
          {/* Alertas fitosanitarias */}
          <section className="bg-white rounded-xl border border-[#e8ecef] shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-slideUp">
            <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#e8ecef]">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-lg bg-[#fef9c3] text-[#a16207] flex items-center justify-center">
                  <AlertTriangle className="w-[16px] h-[16px]" strokeWidth={2.2} />
                </span>
                <h2 className="text-[14px] font-bold text-[#1a1f2e]">Alertas</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.location.hash = 'fitosanidad';
                }}
                className="text-[12px] font-semibold text-[#00692e] hover:underline"
              >
                Ver todas
              </button>
            </header>

            <ul className="divide-y divide-[#f1f5f9]">
              {ALERTAS.map((alerta) => (
                <li key={alerta.nombre} className="px-5 py-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#1a1f2e] truncate">
                        {alerta.nombre}
                      </p>
                      <p className="text-[11.5px] text-[#94a3b8] mt-0.5">
                        {alerta.tipo} · {alerta.cultivo}
                      </p>
                    </div>
                    <span className={CLASE_SEVERIDAD[alerta.severidad]}>
                      <span className="badge-dot" />
                      {alerta.severidad}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 mt-2">
                    <span className="h-1.5 flex-1 rounded-full bg-[#f1f5f9] overflow-hidden">
                      <span
                        className="block h-full rounded-full bg-[#dc2626]"
                        style={{ width: `${Math.min(100, alerta.incidencia)}%` }}
                      />
                    </span>
                    <span className="text-[11.5px] font-semibold text-[#64748b]">
                      {alerta.incidencia}% incidencia
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Tareas del día */}
          <section className="bg-white rounded-xl border border-[#e8ecef] shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-slideUp">
            <header className="px-5 py-4 border-b border-[#e8ecef]">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-[#e8f5ee] text-[#00692e] flex items-center justify-center">
                    <CheckCircle2 className="w-[16px] h-[16px]" strokeWidth={2.2} />
                  </span>
                  <h2 className="text-[14px] font-bold text-[#1a1f2e]">
                    Tareas de hoy
                  </h2>
                </div>
                <span className="text-[12px] font-semibold text-[#64748b]">
                  {completadas.length}/{TAREAS.length}
                </span>
              </div>

              <div className="h-1.5 rounded-full bg-[#f1f5f9] overflow-hidden mt-3">
                <div
                  className="h-full rounded-full bg-[#22c55e] transition-[width] duration-300"
                  style={{ width: `${progreso}%` }}
                />
              </div>
            </header>

            <ul className="p-2">
              {TAREAS.map((tarea) => {
                const hecha = completadas.includes(tarea.id);
                return (
                  <li key={tarea.id}>
                    <label
                          className={`flex items-start gap-3 p-2.5 rounded-lg cursor-pointer transition-colors ${
                            hecha ? 'bg-[#f8fafc]' : 'hover:bg-[#f8fafc]'
                          }`}
                    >
                      <input
                        type="checkbox"
                        checked={hecha}
                        onChange={() => alternarTarea(tarea.id)}
                        className="sr-only"
                      />
                      <span
                            className={`mt-px w-[18px] h-[18px] rounded-[5px] border flex items-center justify-center shrink-0 transition-colors ${
                              hecha
                                ? 'bg-[#00692e] border-[#00692e] text-white'
                                : 'border-[#cbd5e1] bg-white text-transparent'
                            }`}
                      >
                        <svg
                          viewBox="0 0 12 10"
                          className="w-[11px] h-[9px]"
                          fill="none"
                          aria-hidden="true"
                        >
                          <path
                            d="M1 5.2 4.2 8.4 11 1.6"
                            stroke="currentColor"
                            strokeWidth={2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>

                      <span className="min-w-0">
                        <span
                              className={`block text-[13px] leading-snug ${
                                hecha
                                  ? 'text-[#94a3b8] line-through'
                                  : 'text-[#374151] font-medium'
                              }`}
                        >
                          {tarea.texto}
                        </span>
                        <span className="inline-block mt-1 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#94a3b8]">
                          {tarea.etiqueta}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Riego */}
          <section className="bg-[#00692e] rounded-xl p-5 text-white shadow-[0_6px_18px_rgba(0,105,46,0.25)] animate-slideUp">
            <div className="flex items-center gap-2">
              <Droplets className="w-[17px] h-[17px] text-[#6dd4a0]" strokeWidth={2.2} />
              <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#a7e8c6]">
                Riego programado
              </span>
            </div>
            <p className="mt-2 text-[19px] font-bold leading-tight">
              Lote 2 · La Esperanza
            </p>
            <p className="text-[12.5px] text-[#c9edd9] mt-0.5">
              Hoy 17:00 · 45 min · goteo
            </p>
            <button
              type="button"
              className="mt-4 w-full h-[34px] rounded-lg bg-white/15 hover:bg-white/25 text-white text-[12.5px] font-semibold transition-colors"
            >
              Ver calendario de riego
            </button>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

export default Dashboard;
