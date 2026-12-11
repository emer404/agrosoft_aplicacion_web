import type { FormEvent, ReactNode } from 'react';

interface EntityModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitting: boolean;
}

const EntityModal = ({ title, children, onClose, onSubmit, submitting }: EntityModalProps) => (
  <div
    className="modal-overlay"
    role="presentation"
    onClick={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}
  >
    <form
      className="modal-panel"
      role="dialog"
      aria-modal="true"
      aria-labelledby="entity-modal-title"
      onSubmit={onSubmit}
    >
      <div className="modal-header">
        <h2 id="entity-modal-title" className="modal-title">
          {title}
        </h2>
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ✕
        </button>
      </div>

      <div className="modal-body">{children}</div>

      <div className="modal-footer">
        <button type="button" onClick={onClose} className="btn-secondary">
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

export default EntityModal;
