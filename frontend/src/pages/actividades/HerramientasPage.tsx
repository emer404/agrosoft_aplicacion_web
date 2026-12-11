import { useState } from 'react';
import { AlertCircle, Pencil, Plus, Trash2, Wrench } from 'lucide-react';
import ActividadBadge from './components/ActividadBadge';
import HerramientaForm from './components/HerramientaForm';
import Pagination from './components/Pagination';
import { useConfirm } from './hooks/useConfirm';
import type { ActividadHerramienta } from './services/api';
import {
  useActualizarHerramienta,
  useCrearHerramienta,
  useEliminarHerramienta,
  useHerramientas,
} from './hooks/useRecursos';
import { getErrorMessage } from './utils/errors';

const HerramientasPage = () => {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<ActividadHerramienta | null>(null);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const { data, isLoading, isError } = useHerramientas(page, 12);
  const crearHerramienta = useCrearHerramienta();
  const actualizarHerramienta = useActualizarHerramienta();
  const eliminarHerramienta = useEliminarHerramienta();

  const herramientas = data?.data ?? [];

  const handleCreate = async (formData: Partial<ActividadHerramienta>) => {
    try {
      await crearHerramienta.mutateAsync(formData);
      setShowForm(false);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo crear la herramienta.'));
    }
  };

  const handleUpdate = async (formData: Partial<ActividadHerramienta>) => {
    try {
      await actualizarHerramienta.mutateAsync({
        id: editingItem!.id_actividad_herramienta!,
        data: formData,
      });
      setShowForm(false);
      setEditingItem(null);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo actualizar la herramienta.'));
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: 'Eliminar herramienta',
      description: '¿Estás seguro de eliminar esta herramienta?',
    });
    if (!confirmed) return;
    try {
      await eliminarHerramienta.mutateAsync(id);
      setError(null);
      if (herramientas.length === 1 && page > 1) setPage(page - 1);
    } catch (err) {
      setError(getErrorMessage(err, 'No se pudo eliminar la herramienta.'));
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-[12.5px] text-[#94a3b8]">
          {isLoading
            ? 'Cargando herramientas…'
            : `${herramientas.length} de ${data?.total ?? 0} herramientas`}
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
          Nueva herramienta
        </button>
      </div>

      {(error || isError) && (
        <div className="alerta-banner animate-fadeIn mb-4" role="alert">
          <AlertCircle className="w-5 h-5 text-red-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Operación no completada</p>
            <p className="alerta-banner-body">
              {error ?? 'No se pudieron cargar las herramientas.'}
            </p>
          </div>
        </div>
      )}

      {showForm && (
        <HerramientaForm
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
          <p>Cargando herramientas…</p>
        </div>
      ) : herramientas.length === 0 ? (
        <div className="tabla-card">
          <div className="tabla-empty">
            <p className="tabla-empty-icon">🔧</p>
            <p>Registra la primera herramienta utilizada en una actividad</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {herramientas.map((h) => (
            <article
              key={h.id_actividad_herramienta}
              className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)]"
            >
              <div className="mb-3 flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#fef9c3] text-[#a16207]">
                    <Wrench className="w-[19px] h-[19px]" strokeWidth={2} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-[14px] font-bold text-[#1a1f2e]">
                      {h.nombre_herramienta}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#94a3b8]">
                      Cantidad: {h.cantidad ?? '—'}
                    </p>
                  </div>
                </div>
              </div>

              {h.descripcion && (
                <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-[#64748b]">
                  {h.descripcion}
                </p>
              )}

              {h.id_actividad != null && (
                <div className="mb-4 flex flex-wrap items-center gap-2 border-t border-[#f1f5f9] pt-3">
                  <ActividadBadge idActividad={h.id_actividad} />
                </div>
              )}

              <div className="acciones-group justify-end">
                <button
                  type="button"
                  className="btn-icon btn-icon-edit"
                  onClick={() => {
                    setEditingItem(h);
                    setShowForm(true);
                  }}
                  title="Editar herramienta"
                  aria-label={`Editar ${h.nombre_herramienta}`}
                >
                  <Pencil className="w-[13px] h-[13px]" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  className="btn-icon btn-icon-delete"
                  onClick={() => handleDelete(h.id_actividad_herramienta!)}
                  title="Eliminar herramienta"
                  aria-label={`Eliminar ${h.nombre_herramienta}`}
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

export default HerramientasPage;
