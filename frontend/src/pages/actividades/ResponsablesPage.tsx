import { useState } from 'react';
import { AlertCircle, Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import ActividadBadge from './components/ActividadBadge';
import Pagination from './components/Pagination';
import ResponsableForm from './components/ResponsableForm';
import { useConfirm } from './hooks/useConfirm';
import type { ActividadResponsable } from './services/api';
import {
  useActualizarResponsable,
  useCrearResponsable,
  useEliminarResponsable,
  useResponsables,
} from './hooks/useRecursos';
import { getErrorMessage } from './utils/errors';

const ESTADOS_ASIGNACION: Record<string, { label: string; className: string; dot: string }> = {
  asignado: {
    label: 'Asignado',
    className: 'bg-[#eff6ff] text-[#1d4ed8]',
    dot: 'bg-[#2563eb]',
  },
  activo: {
    label: 'Activo',
    className: 'bg-[#dcfce7] text-[#15803d]',
    dot: 'bg-[#16a34a]',
  },
  inactivo: {
    label: 'Inactivo',
    className: 'bg-[#f1f5f9] text-[#64748b]',
    dot: 'bg-[#94a3b8]',
  },
  finalizado: {
    label: 'Finalizado',
    className: 'bg-[#fef9c3] text-[#a16207]',
    dot: 'bg-[#ca8a04]',
  },
};

const ResponsablesPage = () => {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ActividadResponsable | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const { data, isLoading, isError } = useResponsables(page, 12);
  const crearResponsable = useCrearResponsable();
  const actualizarResponsable = useActualizarResponsable();
  const eliminarResponsable = useEliminarResponsable();

  const responsables = data?.data ?? [];

  const handleCreate = async (formData: Partial<ActividadResponsable>) => {
    try {
      await crearResponsable.mutateAsync(formData);
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo crear el responsable.'));
    }
  };

  const handleUpdate = async (formData: Partial<ActividadResponsable>) => {
    try {
      await actualizarResponsable.mutateAsync({
        id: editingItem!.id_actividad_responsable!,
        data: formData,
      });
      setShowForm(false);
      setEditingItem(null);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar el responsable.'));
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: 'Eliminar responsable',
      description: '¿Estás seguro de eliminar este responsable?',
    });
    if (!confirmed) return;
    try {
      await eliminarResponsable.mutateAsync(id);
      setError(null);
      if (responsables.length === 1 && page > 1) setPage(page - 1);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar el responsable.'));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-[12.5px] text-[#94a3b8]">
          {isLoading
            ? 'Cargando responsables…'
            : `${responsables.length} de ${data?.total ?? 0} responsables`}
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
          Nuevo responsable
        </button>
      </div>

      {(error || isError) && (
        <div className="alerta-banner animate-fadeIn mb-4" role="alert">
          <AlertCircle className="w-5 h-5 text-red-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Operación no completada</p>
            <p className="alerta-banner-body">
              {error ?? 'No se pudieron cargar los responsables.'}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <ResponsableForm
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
          <p>Cargando responsables…</p>
        </div>
      ) : responsables.length === 0 ? (
        <div className="tabla-card">
          <div className="tabla-empty">
            <p className="tabla-empty-icon">👤</p>
            <p>Asigna la primera persona responsable de una actividad</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {responsables.map((r) => {
            const estadoInfo = ESTADOS_ASIGNACION[r.estado_asignacion ?? ''] ?? {
              label: r.estado_asignacion ?? 'Sin estado',
              className: 'bg-[#f1f5f9] text-[#64748b]',
              dot: 'bg-[#94a3b8]',
            };

            return (
              <article
                key={r.id_actividad_responsable}
                className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)]"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#eff6ff] text-[#1d4ed8]">
                      <UserRound className="w-[19px] h-[19px]" strokeWidth={2} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[14px] font-bold text-[#1a1f2e]">
                        {r.nombre_responsable}
                      </h3>
                      <p className="mt-0.5 text-[12px] text-[#94a3b8]">
                        {r.rol || 'Sin rol asignado'}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${estadoInfo.className}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${estadoInfo.dot}`} />
                    {estadoInfo.label}
                  </span>
                </div>

                {r.descripcion && (
                  <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-[#64748b]">
                    {r.descripcion}
                  </p>
                )}

                {r.id_actividad != null && (
                  <div className="mb-4 flex flex-wrap items-center gap-2 border-t border-[#f1f5f9] pt-3">
                    <ActividadBadge idActividad={r.id_actividad} />
                  </div>
                )}

                <div className="acciones-group justify-end">
                  <button
                    type="button"
                    className="btn-icon btn-icon-edit"
                    onClick={() => {
                      setEditingItem(r);
                      setShowForm(true);
                    }}
                    title="Editar responsable"
                    aria-label={`Editar ${r.nombre_responsable}`}
                  >
                    <Pencil className="w-[13px] h-[13px]" strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon btn-icon-delete"
                    onClick={() => handleDelete(r.id_actividad_responsable!)}
                    title="Eliminar responsable"
                    aria-label={`Eliminar ${r.nombre_responsable}`}
                  >
                    <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
                  </button>
                </div>
              </article>
            );
          })}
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

export default ResponsablesPage;
