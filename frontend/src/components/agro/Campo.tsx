import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

const claseControl = (error?: string) =>
  `h-10 w-full rounded-lg border bg-white px-3 text-[13px] text-[#111827] outline-none transition placeholder:text-[#9CA3AF] focus:ring-[3px] ${
    error
      ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/15'
      : 'border-[#E5E7EB] focus:border-[#22C55E] focus:ring-[#22C55E]/20'
  }`;

interface CampoProps {
  etiqueta: string;
  requerido?: boolean;
  error?: string;
  ayuda?: string;
  completo?: boolean;
  children: ReactNode;
}

export function Campo({
  etiqueta,
  requerido,
  error,
  ayuda,
  completo,
  children,
}: CampoProps) {
  return (
    <label className={`block ${completo ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1.5 block text-[12.5px] font-bold text-[#111827]">
        {etiqueta}
        {requerido && ' *'}
      </span>
      {children}
      <span
        className={`mt-1 block min-h-4 text-[11.5px] ${
          error ? 'text-[#DC2626]' : 'text-[#6B7280]'
        }`}
      >
        {error || ayuda || ''}
      </span>
    </label>
  );
}

interface EntradaProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export function Entrada({ error, className = '', ...props }: EntradaProps) {
  return <input className={`${claseControl(error)} ${className}`} {...props} />;
}

type Opcion = string | { valor: string; texto: string };

interface SeleccionProps extends SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  opciones?: readonly Opcion[];
  vacio?: string;
}

export function Seleccion({
  error,
  opciones = [],
  vacio,
  className = '',
  ...props
}: SeleccionProps) {
  return (
    <select className={`${claseControl(error)} ${className}`} {...props}>
      {vacio !== undefined && <option value="">{vacio}</option>}
      {opciones.map((o) => {
        const valor = typeof o === 'object' ? o.valor : o;
        const texto = typeof o === 'object' ? o.texto : o;
        return (
          <option key={valor} value={valor}>
            {texto}
          </option>
        );
      })}
    </select>
  );
}

interface AreaTextoProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

export function AreaTexto({
  error,
  className = '',
  ...props
}: AreaTextoProps) {
  return (
    <textarea
      className={`${claseControl(error)} h-[84px] resize-none py-2.5 ${className}`}
      {...props}
    />
  );
}
