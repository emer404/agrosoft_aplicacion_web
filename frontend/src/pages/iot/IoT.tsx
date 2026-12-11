import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Check,
  Clock,
  Droplets,
  Eye,
  FlaskConical,
  Gauge,
  LayoutGrid,
  List,
  MapPin,
  Pencil,
  Plus,
  Radio,
  SlidersHorizontal,
  Thermometer,
  Trash2,
  Wifi,
  Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

import AppShell from '../../components/AppShell';
import ConfirmarEliminar from '../../components/agro/ConfirmarEliminar';
import CuadriculaDatos from '../../components/agro/CuadriculaDatos';
import Modal, { Boton } from '../../components/agro/Modal';
import { numero } from '../../components/agro/utilidades';
import FormularioSensor from '../../components/iot/FormularioSensor';
import FormularioTipoSensor from '../../components/iot/FormularioTipoSensor';
import { mostrarToast } from '../../components/toastStore';
import {
  ALERTAS_INICIALES,
  LECTURAS_INICIALES,
  SENSORES_INICIALES,
  TIPOS_INICIALES,
  fueraDeRango,
  type Alerta,
  type ClaveIcono,
  type EstadoSensor,
  type Lectura,
  type Sensor,
  type SeveridadAlerta,
  type TipoSensor,
} from './iotDatos';

/* ── Pestañas ─────────────────────────────────────────────── */
type PestanaId = 'sensores' | 'tipos' | 'lecturas' | 'alertas';

const PESTANAS: { id: PestanaId; etiqueta: string; icono: LucideIcon }[] = [
  { id: 'sensores', etiqueta: 'Sensores', icono: Wifi },
  { id: 'tipos', etiqueta: 'Tipos de sensores', icono: SlidersHorizontal },
  { id: 'lecturas', etiqueta: 'Lecturas', icono: Activity },
  { id: 'alertas', etiqueta: 'Alertas', icono: AlertTriangle },
];


const ICONOS: Record<ClaveIcono, LucideIcon> = {
  temperatura: Thermometer,
  suelo: Droplets,
  ph: FlaskConical,
  ambiental: Wind,
  presion: Gauge,
};

const CLASE_SEVERIDAD: Record<SeveridadAlerta, string> = {
  Alta: 'badge-agotado',
  Media: 'badge-bajo',
  Baja: 'badge-disponible',
};

const CLASE_ESTADO_SENSOR: Record<EstadoSensor, { badge: string; punto: string }> =
  {
    Activo: { badge: 'bg-[#dcfce7] text-[#15803d]', punto: 'bg-[#16a34a]' },
    Inactivo: {
      badge: 'border border-[#e5e7eb] bg-[#f8fafc] text-[#64748b]',
      punto: 'bg-[#94a3b8]',
    },
    'Sin conexión': {
      badge: 'bg-[#ffe4e6] text-[#be123c]',
      punto: 'bg-[#e11d48]',
    },
  };

type FiltroSensores = 'todos' | 'activos' | 'inactivos' | 'sin-conexion';

const FILTROS_SENSORES: { id: FiltroSensores; etiqueta: string }[] = [
  { id: 'todos', etiqueta: 'Todos' },
  { id: 'activos', etiqueta: 'Activos' },
  { id: 'inactivos', etiqueta: 'Inactivos' },
  { id: 'sin-conexion', etiqueta: 'Sin conexión' },
];

const unidadDe = (sensor: Sensor | undefined, tipos: TipoSensor[]) => {
  const tipo = tipos.find((t) => t.id === sensor?.tipoId);
  return tipo?.unidad ?? '';
};

const nombreDeTipo = (sensor: Sensor | undefined, tipos: TipoSensor[]) =>
  tipos.find((t) => t.id === sensor?.tipoId)?.nombre ?? '—';

const valorConUnidad = (valor: number | null, unidad: string) =>
  valor === null ? '—' : `${numero(valor)} ${unidad}`;

/* ── Tarjeta de resumen ───────────────────────────────────── */
type TonoResumen = 'verde' | 'neutro' | 'rojo' | 'ambar';

const TONOS_RESUMEN: Record<
  TonoResumen,
  { fondo: string; borde: string; icono: string; valor: string }
> = {
  verde: {
    fondo: 'bg-[#f0fdf4]',
    borde: 'border-[#dcfce7]',
    icono: 'bg-white text-[#16a34a]',
    valor: 'text-[#15803d]',
  },
  neutro: {
    fondo: 'bg-white',
    borde: 'border-[#e8ecef]',
    icono: 'bg-[#f8fafc] text-[#64748b]',
    valor: 'text-[#1a1f2e]',
  },
  rojo: {
    fondo: 'bg-[#fff1f2]',
    borde: 'border-[#fee2e2]',
    icono: 'bg-white text-[#e11d48]',
    valor: 'text-[#be123c]',
  },
  ambar: {
    fondo: 'bg-[#fffbeb]',
    borde: 'border-[#fef3c7]',
    icono: 'bg-white text-[#d97706]',
    valor: 'text-[#b45309]',
  },
};

interface TarjetaResumenProps {
  icono: LucideIcon;
  valor: number;
  etiqueta: string;
  detalle: string;
  tono: TonoResumen;
}

function TarjetaResumen({
  icono: Icono,
  valor,
  etiqueta,
  detalle,
  tono,
}: TarjetaResumenProps) {
  const clases = TONOS_RESUMEN[tono];
  return (
    <article
      className={`rounded-xl border p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] animate-fadeIn ${clases.fondo} ${clases.borde}`}
    >
      <div className="flex items-center gap-3.5">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] shadow-sm ${clases.icono}`}
        >
          <Icono className="h-[20px] w-[20px]" strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className={`text-[24px] font-bold leading-none ${clases.valor}`}>
            {valor}
          </p>
          <p className="mt-1.5 text-[13px] font-semibold text-[#1a1f2e]">
            {etiqueta}
          </p>
          <p className="mt-0.5 text-[11.5px] text-[#94a3b8]">{detalle}</p>
        </div>
      </div>
    </article>
  );
}

/* ── Tarjeta de sensor ────────────────────────────────────── */
interface TarjetaSensorProps {
  sensor: Sensor;
  tipo: TipoSensor | undefined;
  alVer: () => void;
  alEditar: () => void;
  alEliminar: () => void;
}

function TarjetaSensor({
  sensor,
  tipo,
  alVer,
  alEditar,
  alEliminar,
}: TarjetaSensorProps) {
  const Icono = tipo ? ICONOS[tipo.icono] : Radio;
  const unidad = tipo?.unidad ?? '';
  const sinLectura = sensor.valorActual === null;
  const fuera = fueraDeRango(sensor);
  const estado = CLASE_ESTADO_SENSOR[sensor.estado];

  const porcentaje =
    sensor.valorActual === null
      ? 0
      : Math.min(
          100,
          Math.max(
            4,
            ((sensor.valorActual - sensor.rangoMin) /
              (sensor.rangoMax - sensor.rangoMin)) *
              100,
          ),
        );

  const colorBarra = fuera
    ? 'bg-[#f59e0b]'
    : sensor.estado === 'Inactivo'
      ? 'bg-[#cbd5e1]'
      : 'bg-[#22c55e]';

  const colorValor = fuera
    ? 'text-[#b45309]'
    : sensor.estado === 'Activo'
      ? 'text-[#15803d]'
      : 'text-[#1a1f2e]';

  const borde = sinLectura
    ? 'border-[#fecdd3]'
    : fuera
      ? 'border-[#fde68a]'
      : 'border-[#e8ecef]';

  const pie = sensor.nota
    ? sensor.nota
    : sinLectura
      ? `Sin datos desde ${sensor.actualizado}`
      : `Actualizado ${sensor.actualizado}`;

  return (
    <article
      className={`flex h-full flex-col rounded-xl border bg-white p-4 shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_14px_rgba(0,0,0,0.08)] animate-fadeIn ${borde}`}
    >
      {/* Encabezado: icono, nombre, tipo y estado */}
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#ecfdf5] text-[#0f766e]">
          <Icono className="h-[19px] w-[19px]" strokeWidth={2} />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13.5px] font-bold leading-tight text-[#1a1f2e]">
            {sensor.nombre}
          </h3>
          <p className="mt-1 truncate text-[11px] text-[#94a3b8]">
            {sensor.codigo} · {tipo?.nombre ?? 'Sin tipo'}
          </p>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ${estado.badge}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${estado.punto}`} />
          {sensor.estado}
        </span>
      </div>

      {/* Ubicación */}
      <p className="mt-3 flex items-center gap-1.5 text-[11.5px] text-[#94a3b8]">
        <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
        <span className="truncate">{sensor.ubicacion}</span>
      </p>

      {/* Valor o aviso de conexión */}
      <div className="mt-3 flex-1">
        {sinLectura ? (
          <div className="rounded-lg border border-[#fecdd3] bg-[#fff1f2] px-3 py-2.5">
            <p className="text-[13px] font-bold text-[#be123c]">
              Sin lectura disponible
            </p>
            <p className="mt-0.5 text-[11.5px] text-[#e11d48]">
              Revisa alimentación o enlace del nodo
            </p>
          </div>
        ) : (
          <>
            <p className={`text-[26px] font-bold leading-none ${colorValor}`}>
              {numero(sensor.valorActual)}
              <span className="ml-1 text-[13px] font-semibold">{unidad}</span>
            </p>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#eef2f6]">
              <span
                className={`block h-full rounded-full ${colorBarra}`}
                style={{ width: `${porcentaje}%` }}
              />
            </div>
          </>
        )}

        <p className="mt-1.5 text-right text-[11px] text-[#94a3b8]">
          Rango: {numero(sensor.rangoMin)}–{numero(sensor.rangoMax)} {unidad}
        </p>
      </div>

      {/* Pie: actualización y acciones */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#f1f5f9] pt-3">
        <p className="flex min-w-0 items-center gap-1.5 text-[11px] text-[#94a3b8]">
          <Clock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
          <span className="truncate">{pie}</span>
        </p>
        <div className="acciones-group shrink-0">
          <button
            type="button"
            className="btn-icon"
            onClick={alVer}
            title="Ver detalle"
            aria-label={`Ver detalle de ${sensor.nombre}`}
          >
            <Eye className="h-[13px] w-[13px]" strokeWidth={2} />
          </button>
          <button
            type="button"
            className="btn-icon btn-icon-edit"
            onClick={alEditar}
            title="Editar"
            aria-label={`Editar ${sensor.nombre}`}
          >
            <Pencil className="h-[13px] w-[13px]" strokeWidth={2} />
          </button>
          <button
            type="button"
            className="btn-icon btn-icon-delete"
            onClick={alEliminar}
            title="Eliminar"
            aria-label={`Eliminar ${sensor.nombre}`}
          >
            <Trash2 className="h-[13px] w-[13px]" strokeWidth={2} />
          </button>
        </div>
      </div>
    </article>
  );
}

/* ── Página ───────────────────────────────────────────────── */
function IoT() {
  const [tipos, setTipos] = useState<TipoSensor[]>(TIPOS_INICIALES);
  const [sensores, setSensores] = useState<Sensor[]>(SENSORES_INICIALES);
  const [lecturas, setLecturas] = useState<Lectura[]>(LECTURAS_INICIALES);
  const [alertas, setAlertas] = useState<Alerta[]>(ALERTAS_INICIALES);

  const [pestana, setPestana] = useState<PestanaId>('sensores');
  const [busqueda, setBusqueda] = useState('');
  const [vista, setVista] = useState<'tarjetas' | 'lista'>('tarjetas');
  const [filtroSensor, setFiltroSensor] = useState<FiltroSensores>('todos');
  const [detalle, setDetalle] = useState<Sensor | null>(null);

  const [formTipo, setFormTipo] = useState<{
    abierto: boolean;
    tipo: TipoSensor | null;
  }>({ abierto: false, tipo: null });
  const [formSensor, setFormSensor] = useState<{
    abierto: boolean;
    sensor: Sensor | null;
  }>({ abierto: false, sensor: null });
  const [aEliminar, setAEliminar] = useState<
    { tipo: 'sensor'; item: Sensor } | { tipo: 'tipo'; item: TipoSensor } | null
  >(null);

  const texto = busqueda.trim().toLowerCase();

  const tiposVisibles = useMemo(
    () =>
      tipos.filter(
        (t) =>
          !texto ||
          t.nombre.toLowerCase().includes(texto) ||
          t.unidad.toLowerCase().includes(texto) ||
          String(t.minimo).includes(texto),
      ),
    [tipos, texto],
  );

  const sensoresVisibles = useMemo(
    () =>
      sensores.filter((s) => {
        if (!texto) return true;
        const tipo = nombreDeTipo(s, tipos);
        return [s.nombre, s.ubicacion, s.estado, tipo].some((v) =>
          v.toLowerCase().includes(texto),
        );
      }),
    [sensores, tipos, texto],
  );

  const lecturasVisibles = useMemo(
    () =>
      lecturas.filter((l) => {
        if (!texto) return true;
        const sensor = sensores.find((s) => s.id === l.sensorId);
        return [sensor?.nombre ?? '', nombreDeTipo(sensor, tipos)].some((v) =>
          v.toLowerCase().includes(texto),
        );
      }),
    [lecturas, sensores, tipos, texto],
  );

  const alertasVisibles = useMemo(
    () =>
      alertas.filter((a) => {
        if (!texto) return true;
        const sensor = sensores.find((s) => s.id === a.sensorId);
        return [a.mensaje, a.severidad, sensor?.nombre ?? ''].some((v) =>
          v.toLowerCase().includes(texto),
        );
      }),
    [alertas, sensores, texto],
  );

  const activos = sensores.filter((s) => s.estado === 'Activo').length;
  const inactivos = sensores.filter((s) => s.estado === 'Inactivo').length;
  const problemas = sensores.filter((s) => s.estado === 'Sin conexión').length;
  const pendientes = alertas.filter((a) => !a.atendida).length;

  const conteoSensores: Record<FiltroSensores, number> = {
    todos: sensores.length,
    activos,
    inactivos,
    'sin-conexion': problemas,
  };

  const sensoresFiltrados = useMemo(() => {
    if (filtroSensor === 'todos') return sensoresVisibles;
    if (filtroSensor === 'activos')
      return sensoresVisibles.filter((s) => s.estado === 'Activo');
    if (filtroSensor === 'inactivos')
      return sensoresVisibles.filter((s) => s.estado === 'Inactivo');
    return sensoresVisibles.filter((s) => s.estado === 'Sin conexión');
  }, [sensoresVisibles, filtroSensor]);

  const ubicaciones = useMemo(
    () => [...new Set(sensores.map((s) => s.ubicacion))].sort(),
    [sensores],
  );

  /* ── Tipos de sensor ────────────────────────────────────── */
  const guardarTipo = (
    datos: Omit<TipoSensor, 'id'>,
    id?: string,
  ) => {
    if (id) {
      setTipos((prev) => prev.map((t) => (t.id === id ? { ...datos, id } : t)));
    } else {
      setTipos((prev) => [...prev, { ...datos, id: `t-${Date.now()}` }]);
    }
    setFormTipo({ abierto: false, tipo: null });
    mostrarToast(id ? 'Tipo de sensor actualizado.' : 'Tipo de sensor agregado.');
  };

  /* ── Sensores ───────────────────────────────────────────── */
  const guardarSensor = (
    datos: Omit<Sensor, 'id'>,
    id?: string,
  ) => {
    if (id) {
      setSensores((prev) =>
        prev.map((s) => (s.id === id ? { ...datos, id } : s)),
      );
    } else {
      setSensores((prev) => [...prev, { ...datos, id: `s-${Date.now()}` }]);
    }
    setFormSensor({ abierto: false, sensor: null });
    mostrarToast(id ? 'Sensor actualizado.' : 'Sensor agregado.');
  };

  const eliminar = () => {
    if (!aEliminar) return;

    if (aEliminar.tipo === 'tipo') {
      const enUso = sensores.filter((s) => s.tipoId === aEliminar.item.id).length;
      if (enUso > 0) {
        mostrarToast(
          `No se puede eliminar: ${enUso} sensor${enUso === 1 ? '' : 'es'} usan este tipo.`,
        );
        setAEliminar(null);
        return;
      }
      setTipos((prev) => prev.filter((t) => t.id !== aEliminar.item.id));
      mostrarToast('Tipo de sensor eliminado.');
    } else {
      setSensores((prev) => prev.filter((s) => s.id !== aEliminar.item.id));
      setAlertas((prev) => prev.filter((a) => a.sensorId !== aEliminar.item.id));
      setLecturas((prev) => prev.filter((l) => l.sensorId !== aEliminar.item.id));
      mostrarToast('Sensor eliminado.');
    }

    setAEliminar(null);
  };

  const marcarAtendida = (id: string) => {
    setAlertas((prev) =>
      prev.map((a) => (a.id === id ? { ...a, atendida: true } : a)),
    );
    mostrarToast('Alerta marcada como atendida.');
  };

  return (
    <AppShell
      placeholder="Buscar sensores, tipos o alertas..."
      busqueda={busqueda}
      onBuscar={setBusqueda}
    >
      {/* Encabezado */}
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <Wifi className="h-[18px] w-[18px]" strokeWidth={2} />
            Monitoreo IoT
          </div>
          <p className="page-header-sub">
            Estado de sensores en campo, mediciones actuales y registro de alertas
          </p>
        </div>

        {pendientes > 0 && (
          <button
            type="button"
            onClick={() => {
              setPestana('alertas');
              setBusqueda('');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-[#fde68a] bg-[#fefce8] px-3.5 py-2 text-[12.5px] font-semibold text-[#a16207] transition-colors hover:bg-[#fef9c3]"
          >
            <AlertTriangle className="h-4 w-4" strokeWidth={2.2} />
            {pendientes} alerta{pendientes === 1 ? '' : 's'} sin revisar
          </button>
        )}
      </div>

      {/* Resumen */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaResumen
          icono={Wifi}
          valor={activos}
          etiqueta="Sensores activos"
          detalle="Transmitiendo en línea"
          tono="verde"
        />
        <TarjetaResumen
          icono={Radio}
          valor={inactivos}
          etiqueta="Sensores inactivos"
          detalle="En pausa programada"
          tono="neutro"
        />
        <TarjetaResumen
          icono={AlertTriangle}
          valor={problemas}
          etiqueta="Problemas de conexión"
          detalle="Requiere revisión"
          tono="rojo"
        />
        <TarjetaResumen
          icono={Activity}
          valor={pendientes}
          etiqueta="Alertas pendientes"
          detalle="Avisos recientes"
          tono="ambar"
        />
      </div>

      {/* Pestañas + acción principal */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#e8ecef]">
        <div role="tablist" aria-label="Secciones de monitoreo IoT" className="flex flex-wrap">
          {PESTANAS.map(({ id, etiqueta, icono: Icono }) => {
            const activa = id === pestana;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => {
                  setPestana(id);
                  setBusqueda('');
                }}
                className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3.5 py-2.5 text-[13.5px] font-semibold transition-colors ${
                  activa
                    ? 'border-[#00692e] text-[#00692e]'
                    : 'border-transparent text-[#64748b] hover:text-[#1a1f2e]'
                }`}
              >
                <Icono className="h-4 w-4" strokeWidth={2} />
                {etiqueta}
                {id === 'alertas' && pendientes > 0 && (
                  <span className="min-w-[20px] rounded-full bg-red-500 px-1.5 py-0.5 text-[10.5px] font-bold leading-none text-white">
                    {pendientes}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {pestana === 'tipos' && (
          <Boton
            onClick={() => setFormTipo({ abierto: true, tipo: null })}
            className="mb-1.5"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            Agregar tipo
          </Boton>
        )}

        {pestana === 'sensores' && (
          <Boton
            onClick={() => setFormSensor({ abierto: true, sensor: null })}
            className="mb-1.5"
          >
            <Plus className="h-4 w-4" strokeWidth={2.4} />
            Agregar sensor
          </Boton>
        )}
      </div>

      {/* Filtros y vista (solo sensores) */}
      {pestana === 'sensores' && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar sensores por estado">
            {FILTROS_SENSORES.map(({ id, etiqueta }) => {
              const activo = filtroSensor === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setFiltroSensor(id)}
                  className={`rounded-lg border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors ${
                    activo
                      ? 'border-[#00692e] bg-[#00692e] text-white shadow-sm'
                      : 'border-[#e2e8f0] bg-white text-[#475569] hover:border-[#cbd5e1] hover:bg-[#f8fafc]'
                  }`}
                >
                  {etiqueta} ({conteoSensores[id]})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#e2e8f0] bg-white p-1 shadow-sm">
            <button
              type="button"
              aria-pressed={vista === 'tarjetas'}
              onClick={() => setVista('tarjetas')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                vista === 'tarjetas'
                  ? 'bg-[#00692e] text-white shadow-sm'
                  : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1a1f2e]'
              }`}
            >
              <LayoutGrid className="h-[15px] w-[15px]" strokeWidth={2} />
              Tarjetas
            </button>
            <button
              type="button"
              aria-pressed={vista === 'lista'}
              onClick={() => setVista('lista')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                vista === 'lista'
                  ? 'bg-[#00692e] text-white shadow-sm'
                  : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1a1f2e]'
              }`}
            >
              <List className="h-[15px] w-[15px]" strokeWidth={2} />
              Lista
            </button>
          </div>
        </div>
      )}

      {/* Tarjetas de sensores */}
      {pestana === 'sensores' && vista === 'tarjetas' && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sensoresFiltrados.map((sensor) => (
              <TarjetaSensor
                key={sensor.id}
                sensor={sensor}
                tipo={tipos.find((t) => t.id === sensor.tipoId)}
                alVer={() => setDetalle(sensor)}
                alEditar={() => setFormSensor({ abierto: true, sensor })}
                alEliminar={() => setAEliminar({ tipo: 'sensor', item: sensor })}
              />
            ))}
          </div>

          {sensoresFiltrados.length === 0 && (
            <div className="tabla-card">
              <div className="tabla-empty">
                <p className="tabla-empty-icon">📡</p>
                <p>
                  {sensores.length === 0
                    ? 'Aún no hay sensores registrados'
                    : busqueda.trim()
                      ? `Sin resultados para «${busqueda.trim()}»`
                      : 'Ningún sensor coincide con el filtro'}
                </p>
              </div>
            </div>
          )}
        </>
      )}

      {/* Contenido de la pestaña */}
      <div
        className={
          pestana === 'sensores' && vista === 'tarjetas'
            ? 'hidden'
            : 'tabla-card animate-slideUp'
        }
      >
        {pestana === 'tipos' && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-[#e8ecef] px-[18px] py-3">
              <span className="text-[12.5px] text-[#94a3b8]">
                {tiposVisibles.length} de {tipos.length} tipos
              </span>
            </div>
            <div className="tabla-overflow">
              <table>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Unidad</th>
                    <th>Valor mínimo</th>
                    <th>Valor máximo</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {tiposVisibles.map((tipo) => {
                    const Icono = ICONOS[tipo.icono];
                    return (
                      <tr key={tipo.id}>
                        <td>
                          <span className="flex items-center gap-2.5 font-semibold text-[#374151]">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f0fdf4]">
                              <Icono
                                className="h-[15px] w-[15px] text-[#15803d]"
                                strokeWidth={2}
                              />
                            </span>
                            {tipo.nombre}
                          </span>
                        </td>
                        <td>
                          <span className="inline-flex items-center rounded-full bg-[#dcfce7] px-2.5 py-1 text-[11.5px] font-semibold leading-none text-[#15803d]">
                            {tipo.unidad}
                          </span>
                        </td>
                        <td className="td-unit">
                          {numero(tipo.minimo)} {tipo.unidad}
                        </td>
                        <td className="td-unit">
                          {numero(tipo.maximo)} {tipo.unidad}
                        </td>
                        <td>
                          <div className="acciones-group">
                            <button
                              className="btn-icon btn-icon-edit"
                              onClick={() =>
                                setFormTipo({ abierto: true, tipo })
                              }
                              title="Editar"
                              aria-label={`Editar ${tipo.nombre}`}
                            >
                              <Pencil className="h-[13px] w-[13px]" strokeWidth={2} />
                            </button>
                            <button
                              className="btn-icon btn-icon-delete"
                              onClick={() =>
                                setAEliminar({ tipo: 'tipo', item: tipo })
                              }
                              title="Eliminar"
                              aria-label={`Eliminar ${tipo.nombre}`}
                            >
                              <Trash2 className="h-[13px] w-[13px]" strokeWidth={2} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {tiposVisibles.length === 0 && (
                <div className="tabla-empty">
                  <p className="tabla-empty-icon">📡</p>
                  <p>
                    {tipos.length === 0
                      ? 'Aún no hay tipos de sensor registrados'
                      : `Sin resultados para «${busqueda.trim()}»`}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {pestana === 'sensores' && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-[#e8ecef] px-[18px] py-3">
              <span className="text-[12.5px] text-[#94a3b8]">
                {sensoresFiltrados.length} de {sensores.length} sensores
              </span>
            </div>
            <div className="tabla-overflow">
              <table>
                <thead>
                  <tr>
                    <th>Sensor</th>
                    <th>Tipo</th>
                    <th>Ubicación</th>
                    <th>Estado</th>
                    <th>Última lectura</th>
                    <th>Batería</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {sensoresFiltrados.map((sensor) => {
                    const tipo = tipos.find((t) => t.id === sensor.tipoId);
                    const Icono = tipo ? ICONOS[tipo.icono] : Radio;
                    const estado = CLASE_ESTADO_SENSOR[sensor.estado];

                    return (
                      <tr key={sensor.id}>
                        <td>
                          <span className="flex items-center gap-2.5">
                            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f1f5f9]">
                              <Icono
                                className="h-[15px] w-[15px] text-[#475569]"
                                strokeWidth={2}
                              />
                            </span>
                            <span className="flex flex-col">
                              <span className="font-semibold text-[#374151]">
                                {sensor.nombre}
                              </span>
                              <span className="text-[11px] text-[#94a3b8]">
                                {sensor.codigo}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="td-unit">{tipo?.nombre ?? '—'}</td>
                        <td className="td-unit">{sensor.ubicacion}</td>
                        <td>
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-none ${estado.badge}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${estado.punto}`} />
                            {sensor.estado}
                          </span>
                        </td>
                        <td>
                          <div className="flex flex-col">
                            <span className="font-semibold text-[#374151]">
                              {valorConUnidad(
                                sensor.valorActual,
                                tipo?.unidad ?? '',
                              )}
                            </span>
                            <span className="text-[11.5px] text-[#94a3b8]">
                              {sensor.actualizado}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="flex items-center gap-2">
                            <span
                              className={`min-w-[34px] font-semibold ${
                                sensor.bateria <= 20
                                  ? 'text-[#dc2626]'
                                  : 'text-[#374151]'
                              }`}
                            >
                              {sensor.bateria}%
                            </span>
                            <span className="h-1.5 w-14 overflow-hidden rounded-full bg-[#f1f5f9]">
                              <span
                                className={`block h-full rounded-full ${
                                  sensor.bateria <= 20
                                    ? 'bg-red-500'
                                    : sensor.bateria <= 50
                                      ? 'bg-amber-400'
                                      : 'bg-green-500'
                                }`}
                                style={{ width: `${sensor.bateria}%` }}
                              />
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="acciones-group">
                            <button
                              className="btn-icon"
                              onClick={() => setDetalle(sensor)}
                              title="Ver detalle"
                              aria-label={`Ver detalle de ${sensor.nombre}`}
                            >
                              <Eye className="h-[13px] w-[13px]" strokeWidth={2} />
                            </button>
                            <button
                              className="btn-icon btn-icon-edit"
                              onClick={() =>
                                setFormSensor({ abierto: true, sensor })
                              }
                              title="Editar"
                              aria-label={`Editar ${sensor.nombre}`}
                            >
                              <Pencil className="h-[13px] w-[13px]" strokeWidth={2} />
                            </button>
                            <button
                              className="btn-icon btn-icon-delete"
                              onClick={() =>
                                setAEliminar({ tipo: 'sensor', item: sensor })
                              }
                              title="Eliminar"
                              aria-label={`Eliminar ${sensor.nombre}`}
                            >
                              <Trash2 className="h-[13px] w-[13px]" strokeWidth={2} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {sensoresFiltrados.length === 0 && (
                <div className="tabla-empty">
                  <p className="tabla-empty-icon">📡</p>
                  <p>
                    {sensores.length === 0
                      ? 'Aún no hay sensores registrados'
                      : `Sin resultados para «${busqueda.trim()}»`}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {pestana === 'lecturas' && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-[#e8ecef] px-[18px] py-3">
              <span className="text-[12.5px] text-[#94a3b8]">
                {lecturasVisibles.length} de {lecturas.length} lecturas
              </span>
            </div>
            <div className="tabla-overflow">
              <table>
                <thead>
                  <tr>
                    <th>Sensor</th>
                    <th>Tipo</th>
                    <th>Valor</th>
                    <th>Fecha y hora</th>
                  </tr>
                </thead>
                <tbody>
                  {lecturasVisibles.map((lectura) => {
                    const sensor = sensores.find((s) => s.id === lectura.sensorId);
                    return (
                      <tr key={lectura.id}>
                        <td className="td-nombre">{sensor?.nombre ?? '—'}</td>
                        <td className="td-unit">
                          {nombreDeTipo(sensor, tipos)}
                        </td>
                        <td className="font-semibold text-[#374151]">
                          {valorConUnidad(
                            lectura.valor,
                            unidadDe(sensor, tipos),
                          )}
                        </td>
                        <td className="td-unit">{lectura.fecha}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {lecturasVisibles.length === 0 && (
                <div className="tabla-empty">
                  <p className="tabla-empty-icon">📈</p>
                  <p>
                    {lecturas.length === 0
                      ? 'Aún no hay lecturas registradas'
                      : `Sin resultados para «${busqueda.trim()}»`}
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {pestana === 'alertas' && (
          <>
            <div className="flex items-center justify-between gap-3 border-b border-[#e8ecef] px-[18px] py-3">
              <span className="text-[12.5px] text-[#94a3b8]">
                {alertasVisibles.length} de {alertas.length} alertas
              </span>
            </div>
            <div className="tabla-overflow">
              <table>
                <thead>
                  <tr>
                    <th>Sensor</th>
                    <th>Alerta</th>
                    <th>Severidad</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {alertasVisibles.map((alerta) => {
                    const sensor = sensores.find((s) => s.id === alerta.sensorId);
                    return (
                      <tr key={alerta.id}>
                        <td className="td-nombre">
                          {sensor?.nombre ?? '—'}
                        </td>
                        <td className="max-w-[320px]">{alerta.mensaje}</td>
                        <td>
                          <span
                            className={`badge-estado ${CLASE_SEVERIDAD[alerta.severidad]}`}
                          >
                            <span className="badge-dot" />
                            {alerta.severidad}
                          </span>
                        </td>
                        <td className="td-unit">{alerta.fecha}</td>
                        <td>
                          <span
                            className={`badge-estado ${
                              alerta.atendida
                                ? 'badge-disponible'
                                : 'badge-bajo'
                            }`}
                          >
                            <span className="badge-dot" />
                            {alerta.atendida ? 'Atendida' : 'Pendiente'}
                          </span>
                        </td>
                        <td>
                          {alerta.atendida ? (
                            <span className="td-unit">—</span>
                          ) : (
                            <button
                              type="button"
                              className="btn-entrada"
                              onClick={() => marcarAtendida(alerta.id)}
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
                              Marcar atendida
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {alertasVisibles.length === 0 && (
                <div className="tabla-empty">
                  <p className="tabla-empty-icon">🔔</p>
                  <p>
                    {alertas.length === 0
                      ? 'No hay alertas registradas'
                      : `Sin resultados para «${busqueda.trim()}»`}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Modales */}
      {detalle && (
        <Modal
          abierto
          titulo={detalle.nombre}
          icono={<Radio className="h-4 w-4" />}
          alCerrar={() => setDetalle(null)}
          ancho={560}
          pie={
            <>
              <Boton estilo="secundario" onClick={() => setDetalle(null)}>
                Cerrar
              </Boton>
              <Boton
                onClick={() => {
                  setFormSensor({ abierto: true, sensor: detalle });
                  setDetalle(null);
                }}
              >
                Editar sensor
              </Boton>
            </>
          }
        >
          <CuadriculaDatos
            datos={[
              ['Código', detalle.codigo],
              ['Tipo', nombreDeTipo(detalle, tipos)],
              ['Ubicación', detalle.ubicacion],
              ['Estado', detalle.estado],
              [
                'Valor actual',
                valorConUnidad(
                  detalle.valorActual,
                  unidadDe(detalle, tipos),
                ),
              ],
              [
                'Rango',
                `${numero(detalle.rangoMin)}–${numero(detalle.rangoMax)} ${unidadDe(detalle, tipos)}`,
              ],
              ['Batería', `${detalle.bateria}%`],
              ['Última actualización', detalle.actualizado],
            ]}
          />

          <h4 className="mt-5 text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">
            Últimas lecturas
          </h4>
          <ul className="mt-1 divide-y divide-[#F0F1F3]">
            {lecturas
              .filter((l) => l.sensorId === detalle.id)
              .slice(0, 4)
              .map((lectura) => (
                <li
                  key={lectura.id}
                  className="flex items-center justify-between gap-3 py-2 text-[12.5px]"
                >
                  <span className="text-[#6B7280]">{lectura.fecha}</span>
                  <span className="font-semibold text-[#111827]">
                    {valorConUnidad(
                      lectura.valor,
                      unidadDe(detalle, tipos),
                    )}
                  </span>
                </li>
              ))}
          </ul>
          {lecturas.every((l) => l.sensorId !== detalle.id) && (
            <p className="py-2 text-[12.5px] text-[#6B7280]">
              Este sensor todavía no tiene lecturas registradas.
            </p>
          )}
        </Modal>
      )}

      {formTipo.abierto && (
        <FormularioTipoSensor
          key={formTipo.tipo?.id ?? 'nuevo-tipo'}
          abierto
          tipo={formTipo.tipo}
          alGuardar={guardarTipo}
          alCerrar={() => setFormTipo({ abierto: false, tipo: null })}
        />
      )}

      {formSensor.abierto && (
        <FormularioSensor
          key={formSensor.sensor?.id ?? 'nuevo-sensor'}
          abierto
          sensor={formSensor.sensor}
          tipos={tipos}
          ubicaciones={ubicaciones}
          alGuardar={guardarSensor}
          alCerrar={() => setFormSensor({ abierto: false, sensor: null })}
        />
      )}

      <ConfirmarEliminar
        abierto={Boolean(aEliminar)}
        titulo={
          aEliminar?.tipo === 'tipo'
            ? 'Eliminar tipo de sensor'
            : 'Eliminar sensor'
        }
        pregunta={
          aEliminar?.tipo === 'tipo'
            ? '¿Seguro que quieres eliminar este tipo de sensor?'
            : '¿Seguro que quieres eliminar este sensor? También se eliminarán sus lecturas y alertas.'
        }
        nombre={aEliminar?.item.nombre}
        alCancelar={() => setAEliminar(null)}
        alConfirmar={eliminar}
      />
    </AppShell>
  );
}

export default IoT;
