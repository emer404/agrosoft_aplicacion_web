import { tonoPorEstado, type Tono } from './utilidades';

const TONOS: Record<Tono, string> = {
  verde: 'bg-[#DCFCE7] text-[#15803D]',
  ambar: 'bg-[#FEF3C7] text-[#B45309]',
  rojo: 'bg-[#FEE2E2] text-[#B91C1C]',
  azul: 'bg-[#DBEAFE] text-[#1D4ED8]',
  gris: 'bg-[#F3F4F6] text-[#4B5563]',
};

interface Props {
  texto: string | null | undefined;
  tono?: Tono;
}

/** Insignia de estado: mismos colores que la app de escritorio. */
export default function Insignia({ texto, tono }: Props) {
  if (!texto) return null;
  const clases = TONOS[tono ?? tonoPorEstado(texto)] ?? TONOS.gris;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-none ${clases}`}
    >
      {texto}
    </span>
  );
}
