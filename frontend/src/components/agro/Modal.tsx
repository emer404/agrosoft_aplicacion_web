import { useEffect } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  abierto: boolean;
  titulo: string;
  icono?: ReactNode;
  alCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
  ancho?: number;
}

/** Ventana emergente: velo oscuro, tarjeta blanca y encabezado con botón cerrar. */
export default function Modal({
  abierto,
  titulo,
  icono,
  alCerrar,
  children,
  pie,
  ancho = 500,
}: ModalProps) {
  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === 'Escape') alCerrar();
    };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4"
      onMouseDown={alCerrar}
    >
      <div
        className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-[14px] border border-[#E5E7EB] bg-white shadow-2xl"
        style={{ maxWidth: ancho }}
        onMouseDown={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-[#E5E7EB] px-6">
          {icono && (
            <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-[#14442A]/10 text-[#14442A]">
              {icono}
            </span>
          )}
          <h3 className="flex-1 truncate text-[17px] font-bold text-[#0B291A]">
            {titulo}
          </h3>
          <button
            type="button"
            onClick={alCerrar}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] transition hover:bg-[#F3F4F6]"
            aria-label="Cerrar"
          >
            <X className="h-[15px] w-[15px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {pie && (
          <div className="flex shrink-0 justify-end gap-2.5 border-t border-[#E5E7EB] px-6 py-4">
            {pie}
          </div>
        )}
      </div>
    </div>
  );
}

type EstiloBoton = 'primario' | 'secundario' | 'peligro' | 'contornoVerde';

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  estilo?: EstiloBoton;
}

const ESTILOS: Record<EstiloBoton, string> = {
  primario: 'bg-[#14442A] text-white hover:bg-[#0F3520]',
  secundario:
    'border border-[#E5E7EB] bg-white text-[#111827] hover:bg-[#F9FAFB]',
  peligro: 'bg-[#EF4444] text-white hover:bg-[#DC2626]',
  contornoVerde:
    'border border-[#BBF7D0] bg-[#ECFDF5] text-[#15803D] hover:bg-[#DCFCE7]',
};

/** Botones con los estilos de escritorio. */
export function Boton({
  estilo = 'primario',
  children,
  className = '',
  ...props
}: BotonProps) {
  return (
    <button
      type="button"
      className={`inline-flex h-[38px] items-center justify-center gap-2 rounded-lg px-4 text-[13px] font-bold transition disabled:opacity-50 ${ESTILOS[estilo]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
