import { useState, type ChangeEvent, type FormEvent } from 'react';
import EntityModal from './EntityModal';
import type { ActividadHerramienta } from '../services/api';

interface HerramientaFormProps {
  initialData?: ActividadHerramienta;
  onSubmit: (data: Partial<ActividadHerramienta>) => Promise<void> | void;
  onCancel: () => void;
}

const HerramientaForm = ({ initialData, onSubmit, onCancel }: HerramientaFormProps) => {
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    nombre_herramienta: initialData?.nombre_herramienta || '',
    descripcion: initialData?.descripcion || '',
    cantidad: initialData?.cantidad ?? '',
  });

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.nombre_herramienta.trim()) return;

    try {
      setSubmitting(true);
      await onSubmit({
        nombre_herramienta: formData.nombre_herramienta.trim(),
        descripcion: formData.descripcion.trim() || null,
        cantidad: formData.cantidad === '' ? null : Number(formData.cantidad),
      } as Partial<ActividadHerramienta>);
    } finally {
      setSubmitting(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <EntityModal
      title={initialData ? 'Editar herramienta' : 'Nueva herramienta'}
      onClose={onCancel}
      onSubmit={handleSubmit}
      submitting={submitting}
    >
      <div className="form-group">
        <label htmlFor="h-nombre" className="form-label">
          Nombre *
        </label>
        <input
          id="h-nombre"
          type="text"
          name="nombre_herramienta"
          value={formData.nombre_herramienta}
          onChange={handleChange}
          className="form-input"
          placeholder="Ej: azada, rastrillo, manguera"
          required
          autoFocus
        />
      </div>

      <div className="form-group">
        <label htmlFor="h-cantidad" className="form-label">
          Cantidad
        </label>
        <input
          id="h-cantidad"
          type="number"
          name="cantidad"
          value={formData.cantidad}
          onChange={handleChange}
          min="1"
          className="form-input"
          placeholder="Ej: 2"
        />
      </div>

      <div className="form-group">
        <label htmlFor="h-descripcion" className="form-label">
          Descripción
        </label>
        <input
          id="h-descripcion"
          type="text"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          className="form-input"
          placeholder="Descripción de la herramienta"
        />
      </div>
    </EntityModal>
  );
};

export default HerramientaForm;
