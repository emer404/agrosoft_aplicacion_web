import { CalendarDays, Pencil, Sprout, Trash2 } from 'lucide-react';
import type { Actividad } from '../services/api';

interface ActividadCardProps {
  actividad: Actividad;
  onEdit: (actividad: Actividad) => void;
  onDelete: (id: number) => void;
}

const ESTADOS: Record<string, { label: string; className: string; dot: string }> = {
  pendiente: {
    label: 'Pendiente',
    className: 'bg-[#fef9c3] text-[#a16207]',
    dot: 'bg-[#ca8a04]',
  },
  en_proceso: {
    label: 'En proceso',
    className: 'bg-[#eff6ff] text-[#1d4ed8]',
    dot: 'bg-[#2563eb]',
  },
  completada: {
    label: 'Completada',
    className: 'bg-[#dcfce7] text-[#15803d]',
    dot: 'bg-[#16a34a]',
  },
  cancelada: {
    label: 'Cancelada',
    className: 'bg-[#fee2e2] text-[#b91c1c]',
    dot: 'bg-[#dc2626]',
  },
};

const PRIORIDADES: Record<string, string> = {
  alta: 'text-[#b91c1c]',
  media: 'text-[#a16207]',
  baja: 'text-[#15803d]',
};

const fechaCorta = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Sin fecha';

const ActividadCard = ({ actividad, onEdit, onDelete }: ActividadCardProps) => {
  const estado = actividad.estado || 'pendiente';
  const prioridad = actividad.prioridad || 'media';
  const infoEstado = ESTADOS[estado] ?? ESTADOS.pendiente;

  return (
    <article className="bg-white rounded-xl border border-[#e8ecef] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.06)] transition-shadow hover:shadow-[0_4px_12px_rgba(0,0,0,0.10)]">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#e8f5ee] text-[#00692e]">
            <Sprout className="w-[19px] h-[19px]" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h3 className="truncate text-[14px] font-bold text-[#1a1f2e]">
              {actividad.titulo}
            </h3>
            <p className="mt-0.5 text-[12px] capitalize text-[#94a3b8]">
              {actividad.tipo_actividad.replace('_', ' ')}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex shrink-0 items-center gap-1.5 px-2.5 py-1 rounded-full text-[12px] font-semibold ${infoEstado.className}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${infoEstado.dot}`} />
          {infoEstado.label}
        </span>
      </div>

      {actividad.descripcion ? (
        <p className="mb-4 line-clamp-2 text-[13px] leading-relaxed text-[#64748b]">
          {actividad.descripcion}
        </p>
      ) : (
        <p className="mb-4 text-[13px] text-[#94a3b8]">Sin descripción</p>
      )}

      <div className="mb-4 flex items-center justify-between gap-3 border-t border-[#f1f5f9] pt-3">
        <span className="inline-flex items-center gap-1.5 text-[12px] text-[#64748b]">
          <CalendarDays className="w-3.5 h-3.5" strokeWidth={2} />
          {fechaCorta(actividad.fecha_programada)}
        </span>
        <span
          className={`text-[11.5px] font-semibold uppercase tracking-[0.04em] ${
            PRIORIDADES[prioridad] ?? PRIORIDADES.media
          }`}
        >
          Prioridad {prioridad}
        </span>
      </div>

      <div className="acciones-group justify-end">
        <button
          type="button"
          className="btn-icon btn-icon-edit"
          onClick={() => onEdit(actividad)}
          title="Editar actividad"
          aria-label={`Editar ${actividad.titulo}`}
        >
          <Pencil className="w-[13px] h-[13px]" strokeWidth={2} />
        </button>
        <button
          type="button"
          className="btn-icon btn-icon-delete"
          onClick={() =>
            actividad.id_actividad !== undefined && onDelete(actividad.id_actividad)
          }
          title="Eliminar actividad"
          aria-label={`Eliminar ${actividad.titulo}`}
        >
          <Trash2 className="w-[13px] h-[13px]" strokeWidth={2} />
        </button>
      </div>
    </article>
  );
};

export default ActividadCard;
