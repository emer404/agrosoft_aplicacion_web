import { useEffect, useRef } from 'react';
import { AlertTriangle } from 'lucide-react';

export interface ConfirmOptions {
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
}

interface ConfirmModalProps {
  options: ConfirmOptions;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({ options, onConfirm, onCancel }: ConfirmModalProps) {
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    confirmButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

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
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        aria-describedby={options.description ? 'confirm-modal-description' : undefined}
      >
        <div className="modal-body">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[#fee2e2] text-[#b91c1c]">
              <AlertTriangle className="w-[19px] h-[19px]" strokeWidth={2} />
            </span>
            <div className="min-w-0 pt-0.5">
              <h2 id="confirm-modal-title" className="text-[15px] font-bold text-[#1a1f2e]">
                {options.title}
              </h2>
              {options.description && (
                <p
                  id="confirm-modal-description"
                  className="mt-1 text-[13px] leading-relaxed text-[#64748b]"
                >
                  {options.description}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" onClick={onCancel} className="btn-secondary">
            {options.cancelText ?? 'Cancelar'}
          </button>
          <button
            ref={confirmButtonRef}
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center justify-center gap-2 rounded-lg border-none bg-[#dc2626] px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-[#b91c1c]"
          >
            {options.confirmText ?? 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmModal;
