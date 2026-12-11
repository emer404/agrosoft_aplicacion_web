import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Actividad } from '../services/api';

interface ActividadFormProps {
  onSubmit: (data: Partial<Actividad>) => Promise<void>;
  onCancel: () => void;
  initialData?: Partial<Actividad>;
}

const ActividadForm = ({
  onSubmit,
  onCancel,
  initialData = {},
}: ActividadFormProps) => {
  const isEditing = Boolean(initialData.id_actividad);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    titulo: initialData.titulo || '',
    descripcion: initialData.descripcion || '',
    tipo_actividad: initialData.tipo_actividad || 'siembra',
    estado: initialData.estado || 'pendiente',
    prioridad: initialData.prioridad || 'media',
    fecha_programada: initialData.fecha_programada || '',
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!formData.titulo.trim() || formData.titulo.trim().length < 3) return;

    try {
      setSubmitting(true);
      const dataToSubmit = {
        titulo: formData.titulo.trim(),
        descripcion: formData.descripcion.trim() || undefined,
        tipo_actividad: formData.tipo_actividad,
        estado: formData.estado,
        prioridad: formData.prioridad,
        fecha_programada: formData.fecha_programada || undefined,
        fecha_inicio: undefined,
        fecha_fin: undefined,
      };
      await onSubmit(dataToSubmit);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="actividad-form-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="actividad-form-title" className="modal-title">
              {isEditing ? 'Editar actividad' : 'Nueva actividad'}
            </h2>
            <p className="text-[12px] text-[#94a3b8] mt-0.5">
              {isEditing
                ? 'Actualiza la información necesaria.'
                : 'Completa los datos para programar el trabajo.'}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Cerrar formulario"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="form-group">
              <label htmlFor="titulo" className="form-label">
                Nombre de la actividad
              </label>
              <input
                id="titulo"
                name="titulo"
                value={formData.titulo}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={150}
                autoFocus
                className="form-input"
                placeholder="Por ejemplo: Riego del lote norte"
              />
            </div>

            <div className="form-group">
              <label htmlFor="descripcion" className="form-label">
                Descripción{' '}
                <span className="font-normal text-[#94a3b8]">(opcional)</span>
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                rows={3}
                className="form-input resize-none"
                placeholder="Agrega una nota útil para el equipo"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="tipo_actividad" className="form-label">
                  Tipo de trabajo
                </label>
                <select
                  id="tipo_actividad"
                  name="tipo_actividad"
                  value={formData.tipo_actividad}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="siembra">Siembra</option>
                  <option value="riego">Riego</option>
                  <option value="fertilizacion">Fertilización</option>
                  <option value="cosecha">Cosecha</option>
                  <option value="poda">Poda</option>
                  <option value="plagas">Control de plagas</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="fecha_programada" className="form-label">
                  Fecha programada{' '}
                  <span className="font-normal text-[#94a3b8]">(opcional)</span>
                </label>
                <input
                  id="fecha_programada"
                  name="fecha_programada"
                  type="date"
                  value={formData.fecha_programada}
                  onChange={handleChange}
                  className="form-input"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="estado" className="form-label">
                  Estado inicial
                </label>
                <select
                  id="estado"
                  name="estado"
                  value={formData.estado}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_proceso">En proceso</option>
                  <option value="completada">Completada</option>
                  <option value="cancelada">Cancelada</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="prioridad" className="form-label">
                  Prioridad
                </label>
                <select
                  id="prioridad"
                  name="prioridad"
                  value={formData.prioridad}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Baja</option>
                </select>
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Guardando…'
                : isEditing
                  ? 'Guardar cambios'
                  : 'Crear actividad'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ActividadForm;
