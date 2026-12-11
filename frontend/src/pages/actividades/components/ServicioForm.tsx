import { useState, type ChangeEvent, type FormEvent } from 'react';
import EntityModal from './EntityModal';
import type { ActividadServicio } from '../services/api';

interface ServicioFormProps {
  initialData?: ActividadServicio;
  onSubmit: (data: Partial<ActividadServicio>) => Promise<void> | void;
  onCancel: () => void;
}

const ServicioForm = ({ initialData, onSubmit, onCancel }: ServicioFormProps) => {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nombre_servicio: initialData?.nombre_servicio || '',
    descripcion: initialData?.descripcion || '',
    costo: initialData?.costo ?? '',
    proveedor: initialData?.proveedor || '',
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.nombre_servicio.trim()) return;

    try {
      setSubmitting(true);
      await onSubmit({
        nombre_servicio: formData.nombre_servicio.trim(),
        descripcion: formData.descripcion.trim() || null,
        costo: formData.costo === '' ? undefined : Number(formData.costo),
        proveedor: formData.proveedor.trim() || null,
      } as Partial<ActividadServicio>);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <EntityModal
      title={initialData ? 'Editar servicio' : 'Nuevo servicio'}
      onClose={onCancel}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <div className="form-group">
        <label htmlFor="s-nombre" className="form-label">
          Nombre del servicio *
        </label>
        <input
          id="s-nombre"
          type="text"
          name="nombre_servicio"
          value={formData.nombre_servicio}
          onChange={handleChange}
          className="form-input"
          placeholder="Ej: fumigación, fertilización"
          required
          autoFocus
        />
      </div>

      <div className="form-group">
        <label htmlFor="s-descripcion" className="form-label">
          Descripción
        </label>
        <textarea
          id="s-descripcion"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          rows={2}
          className="form-input resize-none"
          placeholder="Descripción del servicio"
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="s-costo" className="form-label">
            Costo
          </label>
          <input
            id="s-costo"
            type="number"
            name="costo"
            value={formData.costo}
            onChange={handleChange}
            min="0"
            step="0.01"
            className="form-input"
            placeholder="0"
          />
        </div>

        <div className="form-group">
          <label htmlFor="s-proveedor" className="form-label">
            Proveedor
          </label>
          <input
            id="s-proveedor"
            type="text"
            name="proveedor"
            value={formData.proveedor}
            onChange={handleChange}
            className="form-input"
            placeholder="Nombre del proveedor"
          />
        </div>
      </div>
    </EntityModal>
  );
};

export default ServicioForm;
