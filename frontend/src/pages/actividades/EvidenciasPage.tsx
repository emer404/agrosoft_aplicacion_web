import { useState } from 'react';
import { AlertCircle, FileText, Plus, Trash2 } from 'lucide-react';
import ActividadBadge from './components/ActividadBadge';
import EvidenciaForm from './components/EvidenciaForm';
import Pagination from './components/Pagination';
import { useConfirm } from './hooks/useConfirm';
import { API_URL } from './services/api';
import { useCrearEvidencia, useEliminarEvidencia, useEvidencias } from './hooks/useEvidencias';
import { getErrorMessage } from './utils/errors';

const TIPOS_EVIDENCIA: Record<string, string> = {
  foto: 'Foto',
  video: 'Video',
  documento: 'Documento',
  otro: 'Otro',
};

const EvidenciasPage = () => {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const confirm = useConfirm();

  const { data, isLoading, isError } = useEvidencias(page, 12);
  const crearEvidencia = useCrearEvidencia();
  const eliminarEvidencia = useEliminarEvidencia();

  const evidencias = data?.data ?? [];

  const handleCreate = async (formData: FormData) => {
    try {
      await crearEvidencia.mutateAsync(formData);
      setShowForm(false);
      setError(null);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'No se pudo crear la evidencia. Verifica el archivo y los datos.',
        ),
      );
    }
  };

  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: 'Eliminar evidencia',
      description: 'El archivo también se eliminará permanentemente.',
    });
    if (!confirmed) return;
    try {
      await eliminarEvidencia.mutateAsync(id);
      setError(null);
      if (evidencias.length === 1 && page > 1) setPage(page - 1);
    } catch (requestError) {
      setError(
        getErrorMessage(
          requestError,
          'No se pudo eliminar la evidencia. Inténtalo de nuevo.',
        ),
      );
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-[12.5px] text-[#94a3b8]">
          {isLoading
            ? 'Cargando evidencias…'
            : `${evidencias.length} de ${data?.total ?? 0} evidencias`}
        </span>
        <button
          type="button"
          className="btn-primary"
          onClick={() => {
            setError(null);
            setShowForm(true);
          }}
        >
          <Plus className="w-4 h-4" strokeWidth={2.4} />
          Nueva evidencia
        </button>
      </div>

      {(error || isError) && (
        <div className="alerta-banner animate-fadeIn mb-4" role="alert">
          <AlertCircle className="w-5 h-5 text-red-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">Operación no completada</p>
            <p className="alerta-banner-body">
              {error ?? 'No se pudieron cargar las evidencias.'}
            </p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="loading-card">
          <div className="spinner" />
          <p>Cargando evidencias…</p>
        </div>
      ) : evidencias.length === 0 ? (
        <div className="tabla-card">
          <div className="tabla-empty">
            <p className="tabla-empty-icon">🖼️</p>
            <p>Aún no hay evidencias registradas</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {evidencias.map((evidencia) => (
            <div
              key={evidencia.id_actividad_evidencia}
              className="group relative overflow-hidden rounded-xl border border-[#e8ecef] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)]"
            >
              <a
                href={`${API_URL}${evidencia.archivo_url}`}
                target="_blank"
                rel="noreferrer"
                aria-label={`Abrir evidencia de la actividad ${evidencia.id_actividad}`}
              >
                {evidencia.tipo_evidencia === 'foto' ? (
                  <img
                    src={`${API_URL}${evidencia.archivo_url}`}
                    alt={evidencia.descripcion || 'Evidencia de actividad'}
                    className="aspect-video w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-video items-center justify-center gap-2 bg-[#f8fafc] text-[13px] font-semibold text-[#64748b]">
                    <FileText className="w-4 h-4" strokeWidth={2} />
                    Abrir {TIPOS_EVIDENCIA[evidencia.tipo_evidencia] ?? evidencia.tipo_evidencia}
                  </div>
                )}
              </a>

              <div className="p-4">
                <div className="flex items-center justify-between gap-3">
                  {evidencia.id_actividad != null && (
                    <ActividadBadge idActividad={evidencia.id_actividad} />
                  )}
                  <span className="shrink-0 text-[11.5px] text-[#94a3b8]">
                    {evidencia.fecha_registro
                      ? new Date(evidencia.fecha_registro).toLocaleDateString('es-CO')
                      : ''}
                  </span>
                </div>
                {evidencia.descripcion && (
                  <p className="mt-1.5 line-clamp-2 text-[12.5px] text-[#64748b]">
                    {evidencia.descripcion}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => handleDelete(evidencia.id_actividad_evidencia!)}
                className="btn-icon btn-icon-delete absolute top-2 right-2 opacity-0 transition-opacity group-hover:opacity-100"
                title="Eliminar evidencia"
                aria-label="Eliminar evidencia"
              >
                <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={data?.totalPages ?? 0}
        total={data?.total ?? 0}
        onPageChange={setPage}
      />

      {showForm && (
        <EvidenciaForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
          submitting={crearEvidencia.isPending}
        />
      )}
    </div>
  );
};

export default EvidenciasPage;
