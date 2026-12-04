import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  Leaf,
  Pencil,
  Plus,
  Search,
  Sprout,
  Trash2,
  Virus,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import AppShell from '../components/AppShell';
import FitosanidadModal from '../components/FitosanidadModal';
import type {
  CategoriaFitosanitaria,
  RegistroFitosanitario,
  Severidad,
} from '../components/FitosanidadModal';

/* ── Configuración de pestañas ────────────────────────────── */
interface Pestana {
  id: CategoriaFitosanitaria;
  etiqueta: string;
  articulo: string;
  plural: string;
  icono: LucideIcon;
  descripcion: string;
}

const PESTANAS: Pestana[] = [
  {
    id: 'plagas',
    etiqueta: 'Plagas',
    articulo: 'plaga',
    plural: 'plagas',
    icono: Bug,
    descripcion: 'Insectos, ácaros y moluscos que afectan los cultivos',
  },
  {
    id: 'enfermedades',
    etiqueta: 'Enfermedades',
    articulo: 'enfermedad',
    plural: 'enfermedades',
    icono: Virus,
    descripcion: 'Hongos, bacterias y virus detectados en la finca',
  },
  {
    id: 'arvenses',
    etiqueta: 'Arvenses',
    articulo: 'arvense',
    plural: 'arvenses',
    icono: Sprout,
    descripcion: 'Malezas que compiten por agua, luz y nutrientes',
  },
];

/* ── Datos de ejemplo (hasta conectar la API) ─────────────── */
const DATOS_INICIALES: Record<CategoriaFitosanitaria, RegistroFitosanitario[]> = {
  plagas: [
    {
      id: 'p1',
      nombre: 'Broca del café',
      nombreCientifico: 'Hypothenemus hampei',
      cultivos: ['Café'],
      severidad: 'Alta',
      incidencia: 18,
      ultimaDeteccion: '2026-11-18',
    },
    {
      id: 'p2',
      nombre: 'Mosca blanca',
      nombreCientifico: 'Bemisia tabaci',
      cultivos: ['Tomate', 'Pimentón'],
      severidad: 'Media',
      incidencia: 12,
      ultimaDeteccion: '2026-11-12',
    },
    {
      id: 'p3',
      nombre: 'Ácaro rojo',
      nombreCientifico: 'Oligonychus ilicis',
      cultivos: ['Café'],
      severidad: 'Media',
      incidencia: 8,
      ultimaDeteccion: '2026-11-05',
    },
    {
      id: 'p4',
      nombre: 'Hormiga arriera',
      nombreCientifico: 'Atta cephalotes',
      cultivos: ['Cacao', 'Café'],
      severidad: 'Media',
      incidencia: 9,
      ultimaDeteccion: '2026-11-20',
    },
    {
      id: 'p5',
      nombre: 'Barrenador del tallo',
      nombreCientifico: 'Diatraea saccharalis',
      cultivos: ['Caña', 'Maíz'],
      severidad: 'Baja',
      incidencia: 4,
      ultimaDeteccion: '2026-10-28',
    },
  ],
  enfermedades: [
    {
      id: 'e1',
      nombre: 'Roya del café',
      nombreCientifico: 'Hemileia vastatrix',
      cultivos: ['Café'],
      severidad: 'Alta',
      incidencia: 22,
      ultimaDeteccion: '2026-11-22',
    },
    {
      id: 'e2',
      nombre: 'Moniliasis del cacao',
      nombreCientifico: 'Moniliophthora roreri',
      cultivos: ['Cacao'],
      severidad: 'Alta',
      incidencia: 15,
      ultimaDeteccion: '2026-11-19',
    },
    {
      id: 'e3',
      nombre: 'Sigatoka negra',
      nombreCientifico: 'Pseudocercospora fijiensis',
      cultivos: ['Plátano'],
      severidad: 'Media',
      incidencia: 11,
      ultimaDeteccion: '2026-11-10',
    },
    {
      id: 'e4',
      nombre: 'Tizón tardío',
      nombreCientifico: 'Phytophthora infestans',
      cultivos: ['Papa', 'Tomate'],
      severidad: 'Media',
      incidencia: 7,
      ultimaDeteccion: '2026-10-30',
    },
    {
      id: 'e5',
      nombre: 'Antracnosis',
      nombreCientifico: 'Colletotrichum gloeosporioides',
      cultivos: ['Mango', 'Papaya'],
      severidad: 'Baja',
      incidencia: 5,
      ultimaDeteccion: '2026-11-02',
    },
  ],
  arvenses: [
    {
      id: 'a1',
      nombre: 'Coquito',
      nombreCientifico: 'Cyperus rotundus',
      cultivos: ['Maíz', 'Tomate'],
      severidad: 'Alta',
      incidencia: 25,
      ultimaDeteccion: '2026-11-21',
    },
    {
      id: 'a2',
      nombre: 'Caminadora',
      nombreCientifico: 'Rottboellia cochinchinensis',
      cultivos: ['Caña', 'Maíz'],
      severidad: 'Media',
      incidencia: 14,
      ultimaDeteccion: '2026-11-14',
    },
    {
      id: 'a3',
      nombre: 'Grama',
      nombreCientifico: 'Cynodon dactylon',
      cultivos: ['Café', 'Cítricos'],
      severidad: 'Media',
      incidencia: 10,
      ultimaDeteccion: '2026-11-01',
    },
    {
      id: 'a4',
      nombre: 'Bledo',
      nombreCientifico: 'Amaranthus spinosus',
      cultivos: ['Hortalizas'],
      severidad: 'Baja',
      incidencia: 6,
      ultimaDeteccion: '2026-11-08',
    },
    {
      id: 'a5',
      nombre: 'Batatilla',
      nombreCientifico: 'Ipomoea triloba',
      cultivos: ['Cacao', 'Plátano'],
      severidad: 'Baja',
      incidencia: 5,
      ultimaDeteccion: '2026-10-26',
    },
  ],
};

const CLASE_SEVERIDAD: Record<Severidad, string> = {
  Alta: 'badge-agotado',
  Media: 'badge-bajo',
  Baja: 'badge-disponible',
};

const BARRA_SEVERIDAD: Record<Severidad, string> = {
  Alta: 'bg-red-500',
  Media: 'bg-amber-400',
  Baja: 'bg-green-500',
};

const formatearFecha = (fecha: string) =>
  new Date(`${fecha}T00:00:00`).toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

/* ── Página ───────────────────────────────────────────────── */
function Fitosanidad() {
  const [categoria, setCategoria] = useState<CategoriaFitosanitaria>('plagas');
  const [datos, setDatos] =
    useState<Record<CategoriaFitosanitaria, RegistroFitosanitario[]>>(DATOS_INICIALES);
  const [busqueda, setBusqueda] = useState('');
  const [filtroSeveridad, setFiltroSeveridad] = useState<Severidad | 'todas'>('todas');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [registroEditando, setRegistroEditando] =
    useState<RegistroFitosanitario | null>(null);

  const pestana = PESTANAS.find((p) => p.id === categoria) ?? PESTANAS[0];
  const registros = datos[categoria];

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return registros.filter((r) => {
      const coincideTexto =
        !texto ||
        r.nombre.toLowerCase().includes(texto) ||
        r.nombreCientifico.toLowerCase().includes(texto) ||
        r.cultivos.some((c) => c.toLowerCase().includes(texto));

      const coincideSeveridad =
        filtroSeveridad === 'todas' || r.severidad === filtroSeveridad;

      return coincideTexto && coincideSeveridad;
    });
  }, [registros, busqueda, filtroSeveridad]);

  const alertas = registros.filter((r) => r.severidad === 'Alta');

  const abrirModalNuevo = () => {
    setRegistroEditando(null);
    setModalAbierto(true);
  };

  const abrirModalEdicion = (registro: RegistroFitosanitario) => {
    setRegistroEditando(registro);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    setModalAbierto(false);
    setRegistroEditando(null);
  };

  const guardarRegistro = (
    datosFormulario: Omit<RegistroFitosanitario, 'id'>,
    id?: string,
  ) => {
    setDatos((prev) => {
      const lista = prev[categoria];

      if (id) {
        return {
          ...prev,
          [categoria]: lista.map((r) =>
            r.id === id ? { ...datosFormulario, id } : r,
          ),
        };
      }

      return {
        ...prev,
        [categoria]: [
          ...lista,
          { ...datosFormulario, id: `${categoria}-${Date.now()}` },
        ],
      };
    });
    cerrarModal();
  };

  const eliminarRegistro = (registro: RegistroFitosanitario) => {
    if (
      window.confirm(
        `¿Eliminar «${registro.nombre}» del registro de ${pestana.plural}?`,
      )
    ) {
      setDatos((prev) => ({
        ...prev,
        [categoria]: prev[categoria].filter((r) => r.id !== registro.id),
      }));
    }
  };

  return (
    <AppShell>
      {/* Encabezado */}
      <div className="page-header animate-fadeIn">
        <div>
          <div className="page-header-eyebrow">
            <Leaf className="w-[18px] h-[18px]" strokeWidth={2} />
            Fitosanidad
          </div>
          <p className="page-header-sub">
            Gestión integrada de plagas, enfermedades y arvenses de la finca
          </p>
        </div>
        <button className="btn-primary" onClick={abrirModalNuevo}>
          <Plus className="w-4 h-4" strokeWidth={2.4} />
          Registrar {pestana.articulo}
        </button>
      </div>

      {/* Pestañas */}
      <div
        role="tablist"
        aria-label="Categorías fitosanitarias"
        className="flex flex-wrap gap-1 bg-white border border-[#e8ecef] rounded-xl p-1.5 shadow-sm mb-4 animate-fadeIn"
      >
        {PESTANAS.map(({ id, etiqueta, icono: Icono, descripcion }) => {
          const activa = id === categoria;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activa}
              onClick={() => {
                setCategoria(id);
                setBusqueda('');
                setFiltroSeveridad('todas');
              }}
              title={descripcion}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-[13.5px] font-semibold transition-colors ${
                    activa
                      ? 'bg-[#00692e] text-white shadow-sm'
                      : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1a1f2e]'
                  }`}
            >
              <Icono className="w-4 h-4" strokeWidth={2} />
              {etiqueta}
              <span
                    className={`min-w-[22px] px-1.5 py-0.5 rounded-full text-[11px] font-bold ${
                      activa
                        ? 'bg-white/20 text-white'
                        : 'bg-[#f1f5f9] text-[#64748b]'
                    }`}
              >
                {datos[id].length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Alerta de focos severos */}
      {alertas.length > 0 && (
        <div className="alerta-banner animate-fadeIn">
          <AlertTriangle className="w-5 h-5 text-amber-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Alertas fitosanitarias</p>
            <p className="alerta-banner-body">
              <strong>
                {alertas.length}{' '}
                {alertas.length === 1
                  ? `${pestana.articulo} de severidad alta`
                  : `${pestana.plural} de severidad alta`}
              </strong>{' '}
              {alertas.length === 1 ? 'requiere' : 'requieren'} seguimiento:{' '}
              {alertas.map((a) => a.nombre).join(', ')}.
            </p>
          </div>
        </div>
      )}

      {/* Tabla */}
      <div className="tabla-card animate-slideUp">
        {/* Barra de herramientas */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-3 border-b border-[#e8ecef]">
          <div className="relative flex items-center w-full max-w-[320px]">
            <Search
              className="absolute left-3 w-4 h-4 text-[#94a3b8] pointer-events-none"
              strokeWidth={2}
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={`Buscar ${pestana.plural}, cultivo...`}
              aria-label={`Buscar ${pestana.plural}`}
              className="w-full h-[36px] pl-9 pr-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] text-[13px] text-[#1a1f2e] placeholder:text-[#94a3b8] outline-none focus:border-[#00692e] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[12.5px] text-[#94a3b8]">
              {visibles.length} de {registros.length} registros
            </span>
            <select
              value={filtroSeveridad}
              onChange={(e) =>
                setFiltroSeveridad(e.target.value as Severidad | 'todas')
              }
              aria-label="Filtrar por severidad"
              className="h-[36px] px-3 rounded-lg border border-[#e2e8f0] bg-white text-[13px] text-[#475569] outline-none focus:border-[#00692e]"
            >
              <option value="todas">Todas las severidades</option>
              <option value="Alta">Severidad alta</option>
              <option value="Media">Severidad media</option>
              <option value="Baja">Severidad baja</option>
            </select>
          </div>
        </div>

        <div className="tabla-overflow">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Nombre científico</th>
                <th>Cultivos</th>
                <th>Severidad</th>
                <th>Incidencia</th>
                <th>Última detección</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((registro) => (
                <tr key={registro.id}>
                  <td className="td-nombre">{registro.nombre}</td>
                  <td className="italic text-[#64748b]">
                    {registro.nombreCientifico || '—'}
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1">
                      {registro.cultivos.length > 0
                        ? registro.cultivos.map((cultivo) => (
                            <span key={cultivo} className="badge-cat">
                              {cultivo}
                            </span>
                          ))
                        : <span className="td-unit">—</span>}
                    </div>
                  </td>
                  <td>
                    <span className={`badge-estado ${CLASE_SEVERIDAD[registro.severidad]}`}>
                      <span className="badge-dot" />
                      {registro.severidad}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#374151] min-w-[34px]">
                        {registro.incidencia}%
                      </span>
                      <span className="h-1.5 w-16 rounded-full bg-[#f1f5f9] overflow-hidden">
                        <span
                          className={`block h-full rounded-full ${BARRA_SEVERIDAD[registro.severidad]}`}
                          style={{ width: `${Math.min(100, registro.incidencia)}%` }}
                        />
                      </span>
                    </div>
                  </td>
                  <td className="td-unit">
                    {formatearFecha(registro.ultimaDeteccion)}
                  </td>
                  <td>
                    <div className="acciones-group">
                      <button
                        className="btn-icon btn-icon-edit"
                        onClick={() => abrirModalEdicion(registro)}
                        title="Editar"
                        aria-label={`Editar ${registro.nombre}`}
                      >
                        <Pencil className="w-[13px] h-[13px]" strokeWidth={2} />
                      </button>
                      <button
                        className="btn-icon btn-icon-delete"
                        onClick={() => eliminarRegistro(registro)}
                        title="Eliminar"
                        aria-label={`Eliminar ${registro.nombre}`}
                      >
                        <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {visibles.length === 0 && (
            <div className="tabla-empty">
              <p className="tabla-empty-icon">🌱</p>
              <p>
                {registros.length === 0
                  ? `Aún no hay ${pestana.plural} registradas`
                  : `Ningún registro coincide con la búsqueda`}
              </p>
            </div>
          )}
        </div>
      </div>

      {modalAbierto && (
        <FitosanidadModal
          key={registroEditando?.id ?? 'nuevo'}
          abierto
          categoria={categoria}
          registroEditar={registroEditando}
          onGuardar={guardarRegistro}
          onCerrar={cerrarModal}
        />
      )}
    </AppShell>
  );
}

export default Fitosanidad;
