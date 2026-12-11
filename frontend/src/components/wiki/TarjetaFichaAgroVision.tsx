import { Bug, Download, Eye, Leaf, ShieldCheck, Sprout } from 'lucide-react';

import type { FichaAgroVision } from '../../api/agrovision/agroVisionTypes';
import {
  ETIQUETA_TIPO_FICHA,
  TIPO_EPA_DESDE_FICHA,
} from '../../api/agrovision/agroVisionTypes';
import Insignia from '../agro/Insignia';

const ICONO_POR_TIPO: Record<FichaAgroVision['tipo'], typeof Bug> = {
  enfermedad: Bug,
  plaga: Bug,
  deficiencia: Sprout,
  sano: Leaf,
};

const FONDO_POR_TIPO: Record<FichaAgroVision['tipo'], string> = {
  enfermedad: 'bg-[#FEE2E2] text-[#B91C1C]',
  plaga: 'bg-[#FEF3C7] text-[#B45309]',
  deficiencia: 'bg-[#DBEAFE] text-[#1D4ED8]',
  sano: 'bg-[#DCFCE7] text-[#15803D]',
};

interface Props {
  ficha: FichaAgroVision;
  alVer: () => void;
  alImportar: () => void;
}

/**
 * Tarjeta de una ficha externa de AgroVision. Es de solo lectura: la
 * unica accion hacia la wiki local es importar una copia editable.
 */
export default function TarjetaFichaAgroVision({ ficha, alVer, alImportar }: Props) {
  const Icono = ICONO_POR_TIPO[ficha.tipo] ?? Bug;
  const fondo = FONDO_POR_TIPO[ficha.tipo] ?? 'bg-[#F3F4F6] text-[#4B5563]';
  // "sano" no tiene tipoEpa local equivalente, no se puede importar como EPA.
  const puedeImportar = Boolean(TIPO_EPA_DESDE_FICHA[ficha.tipo]);

  return (
    <article className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition hover:border-[#93C5FD] hover:shadow-md">
      {ficha.fotoUrl ? (
        <button
          type="button"
          onClick={alVer}
          className="block h-[130px] w-full overflow-hidden rounded-t-xl bg-[#F9FAFB]"
          title="Ver detalle"
        >
          <img
            src={ficha.fotoUrl}
            alt={ficha.nombreComun}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </button>
      ) : (
        <div className="flex h-[130px] items-center justify-center rounded-t-xl bg-[#F9FAFB]">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-xl ${fondo}`}
          >
            <Icono className="h-[22px] w-[22px]" />
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] ${fondo}`}
          >
            <Icono className="h-[19px] w-[19px]" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-[15px] font-bold text-[#0B291A]">
              {ficha.nombreComun}
            </h3>
            <p className="truncate text-[12px] italic text-[#6B7280]">
              {ficha.nombreCientifico || ficha.cultivo}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[#4B5563]">
            {ETIQUETA_TIPO_FICHA[ficha.tipo] ?? ficha.tipo}
          </span>
          <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
            AgroVision · externa
          </span>
          {ficha.avalada ? (
            <Insignia texto="Avalada" tono="verde" />
          ) : (
            <Insignia texto="Sin aval" tono="ambar" />
          )}
        </div>

        <p className="mt-3 line-clamp-3 min-h-[48px] text-[12.5px] leading-relaxed text-[#4B5563]">
          {ficha.descripcion || ficha.sintomas || 'Sin descripción registrada.'}
        </p>

        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-[#9CA3AF]">
          <ShieldCheck className="h-[13px] w-[13px] shrink-0" />
          {ficha.avalada
            ? 'Revisada por un agrónomo.'
            : 'No revisada por un agrónomo: información de apoyo.'}
        </p>

        <div className="mt-4 flex justify-end gap-1.5 border-t border-[#F0F1F3] pt-3">
          <BotonAccion titulo="Ver detalle" onClick={alVer} color="text-[#1D4ED8]">
            <Eye className="h-[14px] w-[14px]" />
          </BotonAccion>
          <BotonAccion
            titulo={
              puedeImportar
                ? 'Importar como EPA local'
                : 'No se puede importar: no es una EPA'
            }
            onClick={alImportar}
            color={puedeImportar ? 'text-[#16A34A]' : 'text-[#9CA3AF]'}
            deshabilitado={!puedeImportar}
          >
            <Download className="h-[14px] w-[14px]" />
          </BotonAccion>
        </div>
      </div>
    </article>
  );
}

interface BotonAccionProps {
  titulo: string;
  onClick: () => void;
  color: string;
  deshabilitado?: boolean;
  children: React.ReactNode;
}

function BotonAccion({
  titulo,
  onClick,
  color,
  deshabilitado,
  children,
}: BotonAccionProps) {
  return (
    <button
      type="button"
      title={titulo}
      aria-label={titulo}
      onClick={onClick}
      disabled={deshabilitado}
      className={`flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] bg-white transition hover:bg-[#F9FAFB] disabled:cursor-not-allowed disabled:opacity-40 ${color}`}
    >
      {children}
    </button>
  );
}
