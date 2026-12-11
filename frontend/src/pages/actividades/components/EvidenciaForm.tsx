import { useState, type ChangeEvent, type FormEvent } from 'react';

interface EvidenciaFormProps {
  onSubmit: (data: FormData) => void;
  onCancel: () => void;
  submitting?: boolean;
}

const EvidenciaForm = ({ onSubmit, onCancel, submitting = false }: EvidenciaFormProps) => {
  const [formData, setFormData] = useState<{
    tipo_evidencia: string;
    descripcion: string;
    observaciones: string;
    file?: File;
  }>({
    tipo_evidencia: '',
    descripcion: '',
    observaciones: '',
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formData.file) {
      alert('Por favor selecciona un archivo');
      return;
    }
    const submitData = new FormData();
    submitData.append('tipo_evidencia', formData.tipo_evidencia);
    if (formData.descripcion.trim()) submitData.append('descripcion', formData.descripcion.trim());
    if (formData.observaciones.trim()) submitData.append('observaciones', formData.observaciones.trim());
    submitData.append('file', formData.file);
    onSubmit(submitData);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'file') {
      const file = (e.target as HTMLInputElement).files?.[0];
      setFormData((prev) => ({ ...prev, file }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <form
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="evidencia-form-title"
        onSubmit={handleSubmit}
      >
        <div className="modal-header">
          <h2 id="evidencia-form-title" className="modal-title">
            Nueva evidencia
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onCancel}
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label htmlFor="e-tipo" className="form-label">
              Tipo de evidencia *
            </label>
            <select
              id="e-tipo"
              name="tipo_evidencia"
              value={formData.tipo_evidencia}
              onChange={handleChange}
              className="form-input"
              required
            >
              <option value="">Seleccionar tipo</option>
              <option value="foto">Foto</option>
              <option value="video">Video</option>
              <option value="documento">Documento</option>
              <option value="otro">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="e-file" className="form-label">
              Archivo *
            </label>
            <input
              id="e-file"
              type="file"
              name="file"
              onChange={handleChange}
              accept="image/*,video/*,.pdf,.doc,.docx"
              className="form-input"
              required
            />
            <p className="form-hint">
              Máximo 10MB. Imágenes, videos, PDF y documentos.
            </p>
          </div>

          <div className="form-group">
            <label htmlFor="e-descripcion" className="form-label">
              Descripción
            </label>
            <input
              id="e-descripcion"
              type="text"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className="form-input"
              placeholder="Descripción breve"
            />
          </div>

          <div className="form-group">
            <label htmlFor="e-observaciones" className="form-label">
              Observaciones
            </label>
            <textarea
              id="e-observaciones"
              name="observaciones"
              value={formData.observaciones}
              onChange={handleChange}
              rows={2}
              className="form-input resize-none"
              placeholder="Observaciones adicionales"
            />
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onCancel} className="btn-secondary">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EvidenciaForm;
