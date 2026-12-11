import { ClipboardList } from 'lucide-react';
import { useActividadesOptions } from '../hooks/useActividades';

interface ActividadBadgeProps {
  idActividad: number;
}

const TIPOS_ACTIVIDAD: Record<string, string> = {
  siembra: 'Siembra',
  riego: 'Riego',
  fertilizacion: 'Fertilización',
  cosecha: 'Cosecha',
  poda: 'Poda',
  plagas: 'Control de plagas',
};

const ActividadBadge = ({ idActividad }: ActividadBadgeProps) => {
  const { data: actividades } = useActividadesOptions();
  const actividad = actividades?.find((a) => a.id_actividad === idActividad);

  const tipo = actividad
    ? (TIPOS_ACTIVIDAD[actividad.tipo_actividad] ?? actividad.tipo_actividad)
    : '';
  const fecha = actividad?.fecha_programada
    ? new Date(actividad.fecha_programada).toLocaleDateString('es-CO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '';

  return (
    <span
      className="badge-cat max-w-full"
      title={actividad ? `${tipo} · ${fecha}` : undefined}
    >
      <ClipboardList className="w-3.5 h-3.5 shrink-0 mr-1.5" strokeWidth={2} />
      <span className="truncate">
        {actividad ? actividad.titulo : `Actividad #${idActividad}`}
      </span>
    </span>
  );
};

export default ActividadBadge;
