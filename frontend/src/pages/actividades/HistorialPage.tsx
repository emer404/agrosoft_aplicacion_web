import { useState } from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import ActividadBadge from './components/ActividadBadge';
import Pagination from './components/Pagination';
import { useHistorial } from './hooks/useHistorial';

const ACCIONES: Record<string, string> = {
  creacion: 'Creación',
  edicion: 'Edición',
  cambio_estado: 'Cambio de estado',
  eliminacion: 'Eliminación',
};

const HistorialPage = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError } = useHistorial(page, 15);

  const historial = data?.data ?? [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <span className="text-[12.5px] text-[#94a3b8]">
          {isLoading
            ? 'Cargando historial…'
            : `${historial.length} de ${data?.total ?? 0} registros`}
        </span>
      </div>

      {isError && (
        <div className="alerta-banner animate-fadeIn mb-4" role="alert">
          <AlertCircle className="w-5 h-5 text-red-600 mt-px shrink-0" strokeWidth={2} />
          <div>
            <p className="alerta-banner-title">No se pudo cargar el historial</p>
            <p className="alerta-banner-body">Intenta recargar la página.</p>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="loading-card">
          <div className="spinner" />
          <p>Cargando historial…</p>
        </div>
      ) : historial.length === 0 ? (
        <div className="tabla-card">
          <div className="tabla-empty">
            <p className="tabla-empty-icon">🕘</p>
            <p>Aún no hay movimientos en el historial</p>
          </div>
        </div>
      ) : (
        <div className="tabla-card animate-slideUp">
          <div className="tabla-overflow">
            <table>
              <thead>
                <tr>
                  <th>Acción</th>
                  <th>Actividad</th>
                  <th>Estado</th>
                  <th>Usuario</th>
                  <th>Observaciones</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {historial.map((item) => (
                  <tr key={item.id_actividad_historial}>
                    <td>
                      <span className="badge-cat">
                        {ACCIONES[item.accion] ?? item.accion.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <ActividadBadge idActividad={item.id_actividad} />
                    </td>
                    <td>
                      <span className="td-unit inline-flex items-center gap-1">
                        {item.estado_anterior && (
                          <span className="text-[#b91c1c]">
                            {item.estado_anterior.replace('_', ' ')}
                          </span>
                        )}
                        {item.estado_anterior && item.estado_nuevo && (
                          <ArrowRight className="w-3.5 h-3.5 text-[#cbd5e1]" strokeWidth={2} />
                        )}
                        {item.estado_nuevo && (
                          <span className="text-[#15803d]">
                            {item.estado_nuevo.replace('_', ' ')}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="td-unit">#{item.id_usuario}</td>
                    <td className="td-unit max-w-xs truncate">
                      {item.observaciones || '—'}
                    </td>
                    <td className="td-unit">
                      {item.fecha_registro
                        ? new Date(item.fecha_registro).toLocaleString('es-CO')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

export default HistorialPage;
