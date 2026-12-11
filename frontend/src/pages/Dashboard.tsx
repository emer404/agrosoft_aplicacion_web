import { useMemo, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  CheckCircle2,
  Droplets,
  Leaf,
  Map,
  Package,
  Sprout,
  Users,
} from 'lucide-react';
import AppShell from '../components/AppShell';
import { useUsuarioSesion } from '../api/login/useUsuarioSesion';
import {
  useMarcarTareaDashboard,
  useResumenDashboard,
  type PeriodoDashboard,
} from '../api/dashboard/dashboardQueries';
import { mensajeError } from '../utils/mensajeError';

/* ── Tipos de apoyo ───────────────────────────────────────── */
type Tono = 'verde' | 'ambar' | 'rojo' | 'azul';
type EtiquetaPeriodo = 'Hoy' | 'Semana' | 'Mes';
type EstadoActividad = 'Completado' | 'En revisión' | 'Pendiente';
type Severidad = 'Alta' | 'Media' | 'Baja';

interface Indicador {
  etiqueta: string;
  valor: string;
  unidad?: string;
  detalle: string;
  icono: LucideIcon;
  tono: Tono;
}

const PERIODOS: EtiquetaPeriodo[] = ['Hoy', 'Semana', 'Mes'];

const PERIODO_API: Record<EtiquetaPeriodo, PeriodoDashboard> = {
  Hoy: 'hoy',
  Semana: 'semana',
  Mes: 'mes',
};

/* ── Paleta (misma del resto de la app) ───────────────────── */
const TONOS: Record<Tono, { icono: string; fondo: string }> = {
  verde: { icono: 'text-[#00692e]', fondo: 'bg-[#e8f5ee]' },
  ambar: { icono: 'text-[#a16207]', fondo: 'bg-[#fef9c3]' },
  rojo: { icono: 'text-[#b91c1c]', fondo: 'bg-[#fee2e2]' },
  azul: { icono: 'text-[#1d4ed8]', fondo: 'bg-[#eff6ff]' },
};

const COLORES_CULTIVO = ['#00692e', '#0d9e31', '#22c55e', '#6dd4a0', '#86efac', '#bbf7d0'];

const CLASE_ESTADO: Record<EstadoActividad, string> = {
  Completado: 'badge-estado badge-disponible',
  'En revisión': 'badge-estado badge-bajo',
  Pendiente: 'badge-estado badge-agotado',
};

const CLASE_SEVERIDAD: Record<Severidad, string> = {
  Alta: 'badge-estado badge-agotado',
  Media: 'badge-estado badge-bajo',
  Baja: 'badge-estado badge-disponible',
};

const fechaLarga = () => {
  const texto = new Date().toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
};

/** Saludo según la hora local: días 5–11, tardes 12–19, noches 20–4. */
const saludoSegunHora = () => {
  const hora = new Date().getHours();
  if (hora >= 5 && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 20) return 'Buenas tardes';
  return 'Buenas noches';
};

/** Primer nombre del usuario en sesión ("Laura Gómez" → "Laura"). */
const primerNombre = (nombre?: string | null) =>
  nombre?.trim().split(/\s+/)[0] ?? '';

const formatearHa = (valor: unknown) =>
  Number(valor ?? 0).toLocaleString('es-CO', { maximumFractionDigits: 1 });

const formatearNumero = (valor: unknown) => {
  const numero = Number(valor ?? 0);
  return Number.isFinite(numero) ? numero.toLocaleString('es-CO') : '0';
};

const aSeveridad = (valor: string): Severidad => {
  const normalizada = valor.trim().toLowerCase();
  if (normalizada.startsWith('alta')) return 'Alta';
  if (normalizada.startsWith('baja')) return 'Baja';
  return 'Media';
};

const aEstadoActividad = (valor: string): EstadoActividad => {
  const normalizado = valor.trim().toLowerCase();
  if (normalizado === 'completada' || normalizado === 'completado') return 'Completado';
  if (normalizado === 'en_proceso' || normalizado.includes('revisi')) return 'En revisión';
  return 'Pendiente';
};

const formatearFechaActividad = (fecha: string) => {
  // El backend expone la fecha en ISO 8601 con Z (UTC). Si llegara sin zona
  // ("2026-12-11 04:35:12"), se interpreta como UTC y no como hora local,
  // para no correrla 5 horas al mostrarla.
  const texto = fecha.trim();
  const iso = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(texto)
    ? `${texto.replace(' ', 'T')}Z`
    : texto;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return fecha;
  return parsed.toLocaleString('es-CO', {
    timeZone: 'America/Bogota',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const hoyBogota = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Bogota' }).format(new Date());

const formatearFechaRiego = (fecha: string | null) => {
  if (!fecha) return 'Sin fecha programada';
  if (fecha === hoyBogota()) return 'Hoy';
  const parsed = new Date(`${fecha}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return fecha;
  return parsed.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
};

/* ── Tarjeta KPI ──────────────────────────────────────────── */
function TarjetaIndicador({ indicador }: { indicador: Indicador }) {
  const Icono = indicador.icono;
  const tono = TONOS[indicador.tono];

  return (
    <article className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-fadeIn">
      <span
        className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${tono.fondo} ${tono.icono}`}
      >
        <Icono className="w-[19px] h-[19px]" strokeWidth={2} />
      </span>

      <p className="mt-4 text-[12px] font-semibold uppercase tracking-[0.06em] text-[#64748b]">
        {indicador.etiqueta}
      </p>

      <p className="text-[26px] leading-none font-bold text-[#1a1f2e] mt-1">
        {indicador.valor}
        {indicador.unidad && (
          <span className="ml-1 text-[12px] font-medium text-[#94a3b8]">
            {indicador.unidad}
          </span>
        )}
      </p>

      <p className="mt-3 text-[12px] text-[#94a3b8]">{indicador.detalle}</p>
    </article>
  );
}

/* ── Página ───────────────────────────────────────────────── */
function Dashboard() {
  const usuario = useUsuarioSesion();
  const nombre = primerNombre(usuario?.nombre);
  const [etiquetaPeriodo, setEtiquetaPeriodo] = useState<EtiquetaPeriodo>('Hoy');
  const periodoApi = PERIODO_API[etiquetaPeriodo];

  const { data, isLoading, isError, error, refetch } =
    useResumenDashboard(periodoApi);
  const marcarTarea = useMarcarTareaDashboard();
  const [errorTarea, setErrorTarea] = useState('');

  const indicadores: Indicador[] = useMemo(() => {
    if (!data) return [];
    return [
      {
        etiqueta: 'Área sembrada',
        valor: formatearHa(data.areaSembradaHa),
        unidad: 'ha',
        detalle: `${formatearNumero(data.cultivosActivos)} cultivos activos`,
        icono: Sprout,
        tono: 'verde',
      },
      {
        etiqueta: 'Lotes activos',
        valor: formatearNumero(data.lotesActivos),
        unidad: 'lotes',
        detalle: `${formatearNumero(data.lotesTotal)} lotes registrados`,
        icono: Map,
        tono: 'azul',
      },
      {
        etiqueta: 'Alertas fitosanitarias',
        valor: formatearNumero(data.totalAlertas),
        unidad: 'activas',
        detalle:
          data.totalAlertas === 0
            ? 'sin alertas en el periodo'
            : `${formatearNumero(data.alertasSeveridadAlta)} de severidad alta`,
        icono: Bug,
        tono: 'ambar',
      },
      {
        etiqueta: 'Insumos agotados',
        valor: formatearNumero(data.insumosAgotados),
        unidad: 'insumos',
        detalle:
          data.insumosAgotados === 0
            ? 'todos con stock registrado'
            : 'sin stock registrado',
        icono: Package,
        tono: 'rojo',
      },
    ];
  }, [data]);

  const responsablesUnicos = useMemo(() => {
    if (!data) return 0;
    return new Set(data.actividadReciente.map((fila) => fila.responsable)).size;
  }, [data]);

  const subtituloActividad =
    etiquetaPeriodo === 'Hoy'
      ? 'Movimientos de hoy en la finca'
      : etiquetaPeriodo === 'Semana'
        ? 'Movimientos de los últimos 7 días'
        : 'Movimientos de los últimos 30 días';

  const vacioActividad =
    etiquetaPeriodo === 'Hoy'
      ? 'No hay movimientos hoy'
      : etiquetaPeriodo === 'Semana'
        ? 'Sin movimientos en los últimos 7 días'
        : 'Sin movimientos en los últimos 30 días';

  const vacioAlertas =
    etiquetaPeriodo === 'Hoy'
      ? 'Sin alertas nuevas hoy'
      : etiquetaPeriodo === 'Semana'
        ? 'Sin alertas en los últimos 7 días'
        : 'Sin alertas en los últimos 30 días';

  const tareas = data?.tareasHoy ?? [];
  const tareasHechas = tareas.filter((tarea) => tarea.hecha).length;
  const progreso = tareas.length === 0 ? 0 : Math.round((tareasHechas / tareas.length) * 100);

  const alternarTarea = (id: number, hecha: boolean) => {
    setErrorTarea('');
    marcarTarea.mutate(
      { id, hecha: !hecha },
      {
        onError: (err) =>
          setErrorTarea(
            mensajeError(err, 'No se pudo actualizar la tarea. Intenta de nuevo.'),
          ),
      },
    );
  };

  return (
    <AppShell placeholder="Buscar lotes, cultivos, insumos...">
      {/* Encabezado */}
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <Leaf className="w-[18px] h-[18px]" strokeWidth={2} />
            {saludoSegunHora()}
            {nombre ? `, ${nombre}` : ''}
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
                aria-pressed={etiquetaPeriodo === opcion}
                onClick={() => setEtiquetaPeriodo(opcion)}
                className={`px-3 py-2 sm:py-1.5 rounded-md text-[12.5px] font-semibold transition-colors ${
                  etiquetaPeriodo === opcion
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

      {isLoading ? (
        <div
          className="rounded-xl border border-[#e8ecef] bg-white py-14 text-center shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
          role="status"
          aria-live="polite"
        >
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-[#d7e9dd] border-t-[#00692e]" />
          <p className="text-sm text-[#64748b]">Cargando resumen...</p>
        </div>
      ) : isError ? (
        <div
          className="mb-4 flex items-center justify-between gap-3 rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          role="alert"
        >
          <span>
            {mensajeError(error, 'No se pudo cargar el resumen. Intenta de nuevo.')}
          </span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="font-semibold underline shrink-0"
          >
            Reintentar
          </button>
        </div>
      ) : data ? (
        <>
          {/* Indicadores */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
            {indicadores.map((indicador) => (
              <TarjetaIndicador key={indicador.etiqueta} indicador={indicador} />
            ))}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
            {/* Columna principal */}
            <div className="xl:col-span-2 space-y-5">
              {/* Área por cultivo */}
              <section className="bg-white rounded-xl border border-[#e8ecef] shadow-[0_1px_4px_rgba(0,0,0,0.06)] animate-slideUp">
                <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#e8ecef]">
                  <div>
                    <h2 className="text-[14px] font-bold text-[#1a1f2e]">
                      Área por cultivo
                    </h2>
                    <p className="text-[12px] text-[#94a3b8] mt-0.5">
                      {formatearHa(data.areaSembradaHa)} ha sembradas en la finca
                    </p>
                  </div>
                  <span className="text-[12px] font-medium text-[#64748b]">
                    {formatearNumero(data.cultivosActivos)} cultivos activos
                  </span>
                </header>

                <div className="px-5 py-4 space-y-3.5">
                  {data.areaPorCultivo.length === 0 ? (
                    <p className="text-[12.5px] text-[#94a3b8]">
                      Sin cultivos activos registrados
                    </p>
                  ) : (
                    data.areaPorCultivo.map((cultivo, indice) => {
                      const hectareas = Number(cultivo.hectareas ?? 0);
                      const porcentaje =
                        data.areaSembradaHa > 0
                          ? (hectareas / data.areaSembradaHa) * 100
                          : 0;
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
                                background:
                                  COLORES_CULTIVO[indice % COLORES_CULTIVO.length],
                              }}
                            />
                          </div>

                          <span className="w-[62px] shrink-0 text-right text-[12.5px] font-semibold text-[#1a1f2e]">
                            {formatearHa(hectareas)} ha
                          </span>
                        </div>
                      );
                    })
                  )}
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
                      {subtituloActividad}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[12px] text-[#64748b]">
                    <Users className="w-4 h-4" strokeWidth={2} />
                    {responsablesUnicos}{' '}
                    {responsablesUnicos === 1 ? 'usuario' : 'usuarios'}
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
                      {data.actividadReciente.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="tabla-empty">
                            {vacioActividad}
                          </td>
                        </tr>
                      ) : (
                        data.actividadReciente.map((fila) => {
                          const estado = aEstadoActividad(fila.estado);
                          return (
                            <tr key={`${fila.id}-${fila.titulo}-${fila.fecha}`}>
                              <td className="td-nombre">{fila.titulo}</td>
                              <td>
                                <span className="badge-cat">{fila.modulo}</span>
                              </td>
                              <td className="td-unit">{fila.responsable}</td>
                              <td className="td-unit">
                                {formatearFechaActividad(fila.fecha)}
                              </td>
                              <td>
                                <span className={CLASE_ESTADO[estado]}>
                                  <span className="badge-dot" />
                                  {estado}
                                </span>
                              </td>
                            </tr>
                          );
                        })
                      )}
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
                  {data.alertas.length === 0 ? (
                    <li className="px-5 py-3.5 text-[12.5px] text-[#94a3b8]">
                      {vacioAlertas}
                    </li>
                  ) : (
                    data.alertas.map((alerta) => {
                      const severidad = aSeveridad(alerta.severidad);
                      const incidencia = Number(alerta.incidencia ?? 0);
                      return (
                        <li key={alerta.id} className="px-5 py-3.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-[#1a1f2e] truncate">
                                {alerta.nombre}
                              </p>
                              <p className="text-[11.5px] text-[#94a3b8] mt-0.5">
                                {alerta.tipo} ·{' '}
                                {alerta.cultivo ?? 'Sin cultivo registrado'}
                              </p>
                            </div>
                            <span className={CLASE_SEVERIDAD[severidad]}>
                              <span className="badge-dot" />
                              {severidad}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 mt-2">
                            <span className="h-1.5 flex-1 rounded-full bg-[#f1f5f9] overflow-hidden">
                              <span
                                className="block h-full rounded-full bg-[#dc2626]"
                                style={{ width: `${Math.min(100, Math.max(0, incidencia))}%` }}
                              />
                            </span>
                            <span className="text-[11.5px] font-semibold text-[#64748b]">
                              {formatearNumero(incidencia)}% incidencia
                            </span>
                          </div>
                        </li>
                      );
                    })
                  )}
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
                      {tareasHechas}/{tareas.length}
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full bg-[#f1f5f9] overflow-hidden mt-3">
                    <div
                      className="h-full rounded-full bg-[#22c55e] transition-[width] duration-300"
                      style={{ width: `${progreso}%` }}
                    />
                  </div>
                </header>

                {errorTarea && (
                  <p
                    className="mx-2 mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[12.5px] text-red-700"
                    role="alert"
                  >
                    {errorTarea}
                  </p>
                )}

                <ul className="p-2">
                  {tareas.length === 0 ? (
                    <li className="px-3 py-2.5 text-[12.5px] text-[#94a3b8]">
                      Sin tareas programadas para hoy
                    </li>
                  ) : (
                    tareas.map((tarea) => {
                      const hecha = tarea.hecha;
                      const guardando =
                        marcarTarea.isPending && marcarTarea.variables?.id === tarea.id;
                      return (
                        <li key={tarea.id}>
                          <label
                            className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-[#00692e] focus-within:ring-offset-1 ${
                              hecha
                                ? 'bg-[#f8fafc]'
                                : 'hover:bg-[#f8fafc] ' +
                                  (guardando ? 'cursor-wait opacity-70' : 'cursor-pointer')
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={hecha}
                              disabled={guardando}
                              onChange={() => alternarTarea(tarea.id, hecha)}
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
                                {tarea.titulo}
                              </span>
                              <span className="inline-block mt-1 text-[10.5px] font-semibold uppercase tracking-[0.05em] text-[#94a3b8]">
                                {tarea.etiqueta}
                              </span>
                            </span>
                          </label>
                        </li>
                      );
                    })
                  )}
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
                {data.riegoProximo ? (
                  <>
                    <p className="mt-2 text-[19px] font-bold leading-tight">
                      {data.riegoProximo.titulo}
                    </p>
                    <p className="text-[12.5px] text-[#c9edd9] mt-0.5">
                      {formatearFechaRiego(data.riegoProximo.fechaProgramada)}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="mt-2 text-[19px] font-bold leading-tight">
                      Sin riego programado
                    </p>
                    <p className="text-[12.5px] text-[#c9edd9] mt-0.5">
                      No hay actividades de riego próximas
                    </p>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    window.location.hash = 'actividades';
                  }}
                  className="mt-4 w-full h-[34px] rounded-lg bg-white/15 hover:bg-white/25 text-white text-[12.5px] font-semibold transition-colors"
                >
                  Ver calendario de riego
                </button>
              </section>
            </div>
          </div>
        </>
      ) : null}
    </AppShell>
  );
}

export default Dashboard;
