import { useState, type ChangeEvent, type FormEvent } from 'react';
import EntityModal from './EntityModal';
import type { ActividadResponsable } from '../services/api';

interface ResponsableFormProps {
  initialData?: ActividadResponsable;
  onSubmit: (data: Partial<ActividadResponsable>) => Promise<void> | void;
  onCancel: () => void;
}

const ResponsableForm = ({ initialData, onSubmit, onCancel }: ResponsableFormProps) => {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nombre_responsable: initialData?.nombre_responsable || '',
    descripcion: initialData?.descripcion || '',
    rol: initialData?.rol || '',
    estado_asignacion: initialData?.estado_asignacion || 'asignado',
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.nombre_responsable.trim()) return;

    try {
      setSubmitting(true);
      await onSubmit({
        nombre_responsable: formData.nombre_responsable.trim(),
        descripcion: formData.descripcion.trim() || null,
        rol: formData.rol.trim() || null,
        estado_asignacion: formData.estado_asignacion,
      } as Partial<ActividadResponsable>);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <EntityModal
      title={initialData ? 'Editar responsable' : 'Nuevo responsable'}
      onClose={onCancel}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <div className="form-group">
        <label htmlFor="r-nombre" className="form-label">
          Nombre *
        </label>
        <input
          id="r-nombre"
          type="text"
          name="nombre_responsable"
          value={formData.nombre_responsable}
          onChange={handleChange}
          className="form-input"
          placeholder="Nombre completo"
          required
          autoFocus
        />
      </div>

      <div className="form-group">
        <label htmlFor="r-rol" className="form-label">
          Rol
        </label>
        <input
          id="r-rol"
          type="text"
          name="rol"
          value={formData.rol}
          onChange={handleChange}
          className="form-input"
          placeholder="Ej: Operario, Supervisor"
        />
      </div>

      <div className="form-group">
        <label htmlFor="r-estado" className="form-label">
          Estado de asignación
        </label>
        <select
          id="r-estado"
          name="estado_asignacion"
          value={formData.estado_asignacion}
          onChange={handleChange}
          className="form-input"
        >
          <option value="asignado">Asignado</option>
          <option value="activo">Activo</option>
          <option value="inactivo">Inactivo</option>
          <option value="finalizado">Finalizado</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="r-descripcion" className="form-label">
          Descripción
        </label>
        <input
          id="r-descripcion"
          type="text"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          className="form-input"
          placeholder="Descripción del responsable"
        />
      </div>
    </EntityModal>
  );
};

export default ResponsableForm;
