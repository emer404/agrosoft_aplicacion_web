import { AlertCircle, CheckCircle2, Clock, ListChecks, Plus } from 'lucide-react';
import { useState } from 'react';
import ActividadCard from './components/ActividadCard';
import ActividadForm from './components/ActividadForm';
import Pagination from './components/Pagination';
import { useConfirm } from './hooks/useConfirm';
import type { Actividad } from './services/api';
import {
  useActividades,
  useActividadStats,
  useCrearActividad,
  useActualizarActividad,
  useEliminarActividad,
} from './hooks/useActividades';
import { getErrorMessage } from './utils/errors';

const PAGE_SIZE = 12;

const FILTROS = [
  { key: 'todos', label: 'Todas' },
  { key: 'pendiente', label: 'Pendientes' },
  { key: 'en_proceso', label: 'En proceso' },
  { key: 'completada', label: 'Completadas' },
] as const;

const ActividadesPage = () => {
  const [page, setPage] = useState(1);
  const [filtroEstado, setFiltroEstado] = useState<string>('todos');
  const [showForm, setShowForm] = useState(false);
  const [editingActividad, setEditingActividad] = useState<Actividad | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const { data, isLoading, isError } = useActividades(page, PAGE_SIZE);
  const { data: stats } = useActividadStats();
  const crearActividad = useCrearActividad();
  const actualizarActividad = useActualizarActividad();
  const eliminarActividad = useEliminarActividad();

  const actividades = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 0;

  const conteo = (estado: string) =>
    stats?.find((s) => s.estado === estado)?.total ?? 0;

  const indicadores = [
    {
      label: 'Total',
      value: total,
      icono: ListChecks,
      tono: 'bg-[#e8f5ee] text-[#00692e]',
    },
    {
      label: 'Pendientes',
      value: conteo('pendiente'),
      icono: Clock,
      tono: 'bg-[#fef9c3] text-[#a16207]',
    },
    {
      label: 'En proceso',
      value: conteo('en_proceso'),
      icono: Clock,
      tono: 'bg-[#eff6ff] text-[#1d4ed8]',
    },
    {
      label: 'Completadas',
      value: conteo('completada'),
      icono: CheckCircle2,
      tono: 'bg-[#dcfce7] text-[#15803d]',
    },
  ];

  const handleCreate = async (formData: Partial<Actividad>) => {
    try {
      await crearActividad.mutateAsync(formData);
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'No se pudo crear la actividad. Revisa los campos obligatorios e inténtalo de nuevo.',
        ),
      );
    }
  };

  const handleUpdate = async (formData: Partial<Actividad>) => {
    try {
      await actualizarActividad.mutateAsync({
        id: editingActividad!.id_actividad!,
        data: formData,
      });
      setShowForm(false);
      setEditingActividad(null);
      setError(null);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'No se pudo actualizar la actividad. Revisa los datos e inténtalo de nuevo.',
        ),
      );
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: 'Eliminar actividad',
      description:
        'Se eliminarán también sus evidencias, responsables, herramientas, servicios e historial asociados.',
    });
    if (!confirmed) return;
    try {
      await eliminarActividad.mutateAsync(id);
      setError(null);
      // Si era el último elemento de la página, retrocede una página
      if (actividades.length === 1 && page > 1) setPage(page - 1);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar la actividad. Inténtalo de nuevo.'));
    }
  };

  const handleEdit = (actividad: Actividad) => {
    setEditingActividad(actividad);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingActividad(null);
  };

  const actividadesFiltradas =
    filtroEstado === 'todos'
      ? actividades
      : actividades.filter((a) => a.estado === filtroEstado);

  return (
    <div>
      {/* Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        {indicadores.map((indicador) => {
          const Icono = indicador.icono;
          return (
            <article
              key={indicador.label}
              className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)]"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#64748b]">
                    {indicador.label}
                  </p>
                  <p className="mt-2 text-[26px] leading-none font-bold text-[#1a1f2e]">
                    {indicador.value}
                  </p>
                </div>
                <span
                  className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${indicador.tono}`}
                >
                  <Icono className="w-[19px] h-[19px]" strokeWidth={2} />
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Filtros + acción */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div
          role="group"
          aria-label="Filtrar por estado"
          className="flex flex-wrap items-center gap-1 bg-white border border-[#e8ecef] rounded-lg p-1 shadow-sm"
        >
          {FILTROS.map((filtro) => (
            <button
              key={filtro.key}
              type="button"
              aria-pressed={filtroEstado === filtro.key}
              onClick={() => setFiltroEstado(filtro.key)}
              className={`px-3 py-1.5 rounded-md text-[12.5px] font-semibold transition-colors ${
                filtroEstado === filtro.key
                  ? 'bg-[#00692e] text-white shadow-sm'
                  : 'text-[#64748b] hover:bg-[#f1f5f9] hover:text-[#1a1f2e]'
              }`}
            >
              {filtro.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setError(null);
            setEditingActividad(null);
            setShowForm(true);
          }}
        >
          <Plus className="w-4 h-4" strokeWidth={2.4} />
          Nueva actividad
        </button>
      </div>

      {/* Error */}
      {(error || isError) && (
        <div className="alerta-banner animate-fadeIn mb-4" role="alert">
          <AlertCircle className="w-5 h-5 text-red-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Operación no completada</p>
            <p className="alerta-banner-body">
              {error ?? 'No se pudieron cargar las actividades.'}
            </p>
          </div>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <ActividadForm
          initialData={editingActividad ?? undefined}
          onSubmit={editingActividad ? handleUpdate : handleCreate}
          onCancel={handleCancel}
        />
      )}

      {/* Listado */}
      {isLoading ? (
        <div className="tabla-card">
          <p className="px-[18px] py-8 text-[13px] text-[#94a3b8] text-center">
            Cargando actividades…
          </p>
        </div>
      ) : actividadesFiltradas.length === 0 ? (
        <div className="tabla-card">
          <div className="tabla-empty">
            <p className="tabla-empty-icon">📋</p>
            <p>
              {actividades.length === 0
                ? 'Comienza creando tu primera actividad agrícola'
                : 'Ninguna actividad coincide con el filtro seleccionado'}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {actividadesFiltradas.map((actividad) => (
            <ActividadCard
              key={actividad.id_actividad}
              actividad={actividad}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        onPageChange={setPage}
      />
    </div>
  );
};

export default ActividadesPage;
