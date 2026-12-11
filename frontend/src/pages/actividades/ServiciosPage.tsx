import { useState } from 'react';
import { AlertCircle, Handshake, Pencil, Plus, Trash2 } from 'lucide-react';
import ActividadBadge from './components/ActividadBadge';
import Pagination from './components/Pagination';
import ServicioForm from './components/ServicioForm';
import { useConfirm } from './hooks/useConfirm';
import type { ActividadServicio } from './services/api';
import {
  useActualizarServicio,
  useCrearServicio,
  useEliminarServicio,
  useServicios,
} from './hooks/useRecursos';
import { getErrorMessage } from './utils/errors';

const ServiciosPage = () => {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ActividadServicio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const { data, isLoading, isError } = useServicios(page, 12);
  const crearServicio = useCrearServicio();
  const actualizarServicio = useActualizarServicio();
  const eliminarServicio = useEliminarServicio();

  const servicios = data?.data ?? [];

  const handleCreate = async (formData: Partial<ActividadServicio>) => {
    try {
      await crearServicio.mutateAsync(formData);
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo crear el servicio.'));
    }
  };

  const handleUpdate = async (formData: Partial<ActividadServicio>) => {
    try {
      await actualizarServicio.mutateAsync({
        id: editingItem!.id_actividad_servicio!,
        data: formData,
      });
      setShowForm(false);
      setEditingItem(null);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar el servicio.'));
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: 'Eliminar servicio',
      description: '¿Estás seguro de eliminar este servicio?',
    });
    if (!confirmed) return;
    try {
      await eliminarServicio.mutateAsync(id);
      setError(null);
      if (servicios.length === 1 && page > 1) setPage(page - 1);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar el servicio.'));
    }
  };

  const formatCurrency = (value?: number) =>
    value != null
      ? `$${value.toLocaleString('es-CO', { minimumFractionDigits: 0 })}`
      : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-[12.5px] text-[#94a3b8]">
          {isLoading
            ? 'Cargando servicios…'
            : `${servicios.length} de ${data?.total ?? 0} servicios`}
        </span>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setError(null);
            setEditingItem(null);
            setShowForm(true);
          }}
        >
          <Plus className="w-4 h-4" strokeWidth={2.4} />
          Nuevo servicio
        </button>
      </div>

      {(error || isError) && (
        <div className="alerta-banner animate-fadeIn mb-4" role="alert">
          <AlertCircle className="w-5 h-5 text-red-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Operación no completada</p>
            <p className="alerta-banner-body">
              {error ?? 'No se pudieron cargar los servicios.'}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <ServicioForm
          initialData={editingItem ?? undefined}
          onSubmit={editingItem ? handleUpdate : handleCreate}
          onCancel={() => {
            setShowForm(false);
            setEditingItem(null);
          }}
        />
      )}

      {isLoading ? (
        <div className="loading-card">
          <div className="spinner" />
          <p>Cargando servicios…</p>
        </div>
      ) : servicios.length === 0 ? (
        <div className="tabla-card">
          <div className="tabla-empty">
            <p className="tabla-empty-icon">🤝</p>
            <p>Registra el primer servicio contratado para una actividad</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {servicios.map((s) => (
            <article
              key={s.id_actividad_servicio}
              className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)]"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#e8f5ee] text-[#00692e]">
                    <Handshake className="w-[19px] h-[19px]" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] font-bold text-[#1a1f2e]">
                      {s.nombre_servicio}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#94a3b8]">
                      Proveedor: {s.proveedor || 'Sin proveedor'}
                    </p>
                  </div>
                </div>
                {s.costo != null && (
                  <span className="shrink-0 text-[13px] font-bold text-[#00692e]">
                    {formatCurrency(s.costo)}
                  </span>
                )}
              </div>

              {s.descripcion && (
                <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-[#64748b]">
                  {s.descripcion}
                </p>
              )}

              {s.id_actividad != null && (
                <div className="mb-4 flex flex-wrap items-center gap-2 border-t border-[#f1f5f9] pt-3">
                  <ActividadBadge idActividad={s.id_actividad} />
                </div>
              )}

              <div className="acciones-group justify-end">
                <button
                  type="button"
                  className="btn-icon btn-icon-edit"
                  onClick={() => {
                    setEditingItem(s);
                    setShowForm(true);
                  }}
                  title="Editar servicio"
                  aria-label={`Editar ${s.nombre_servicio}`}
                >
                  <Pencil className="w-[13px] h-[13px]" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="btn-icon btn-icon-delete"
                  onClick={() => handleDelete(s.id_actividad_servicio!)}
                  title="Eliminar servicio"
                  aria-label={`Eliminar ${s.nombre_servicio}`}
                >
                  <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={data?.totalPages ?? 0}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />
    </div>
  );
};

export default ServiciosPage;
