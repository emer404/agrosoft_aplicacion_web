import { Bug, Eye, Leaf, Pencil, Sprout, Trash2 } from 'lucide-react';

import type { Epa } from '../../api/wiki_agronomica/wikiAgronomicaTypes';
import Insignia from '../agro/Insignia';

const ICONO_POR_TIPO: Record<string, typeof Bug> = {
  ENFERMEDAD: Bug,
  PLAGA: Bug,
  ARVENSE: Leaf,
  DEFICIENCIA: Sprout,
};

const FONDO_POR_TIPO: Record<string, string> = {
  ENFERMEDAD: 'bg-[#FEE2E2] text-[#B91C1C]',
  PLAGA: 'bg-[#FEF3C7] text-[#B45309]',
  ARVENSE: 'bg-[#DCFCE7] text-[#15803D]',
  DEFICIENCIA: 'bg-[#DBEAFE] text-[#1D4ED8]',
};

interface Props {
  epa: Epa;
  /** Nombres del catálogo vinculados mediante /epas-tipos-cultivo. */
  cultivosVinculados: string[];
  alVer: () => void;
  alEditar: () => void;
  alEliminar: () => void;
}

/** Tarjeta del listado de la Wiki Agronómica. */
export default function TarjetaEpa({
  epa,
  cultivosVinculados,
  alVer,
  alEditar,
  alEliminar,
}: Props) {
  const Icono = ICONO_POR_TIPO[epa.tipoEpa] ?? Bug;
  const fondo = FONDO_POR_TIPO[epa.tipoEpa] ?? 'bg-[#F3F4F6] text-[#4B5563]';
  const cultivos = cultivosVinculados.length
    ? cultivosVinculados
    : (epa.cultivosAfectados ?? []);

  return (
    <article className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm transition hover:border-[#BBF7D0] hover:shadow-md">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[9px] ${fondo}`}
        >
          <Icono className="h-[19px] w-[19px]" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[15px] font-bold text-[#0B291A]">
            {epa.nombre}
          </h3>
          <p className="truncate text-[12px] italic text-[#6B7280]">
            {epa.nombreCientifico || epa.agenteCausal || 'Sin nombre científico'}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[#4B5563]">
          {epa.tipoEpa}
        </span>
        <Insignia
          texto={epa.severidad}
          tono={
            epa.severidad === 'ALTA'
              ? 'rojo'
              : epa.severidad === 'MEDIA'
                ? 'ambar'
                : 'verde'
          }
        />
        <span className="rounded-full bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
          Incidencia {epa.incidencia}%
        </span>
      </div>

      <p className="mt-3 line-clamp-3 min-h-[48px] text-[12.5px] leading-relaxed text-[#4B5563]">
        {epa.descripcion || epa.sintomas || 'Sin descripción registrada.'}
      </p>

      {cultivos.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {cultivos.slice(0, 4).map((c) => (
            <span
              key={c}
              className="rounded bg-[#F0FDF4] px-2 py-0.5 text-[11px] font-medium text-[#166534]"
            >
              {c}
            </span>
          ))}
          {cultivos.length > 4 && (
            <span className="px-1 py-0.5 text-[11px] text-[#6B7280]">
              +{cultivos.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex justify-end gap-1.5 border-t border-[#F0F1F3] pt-3">
        <BotonAccion titulo="Ver detalle" onClick={alVer} color="text-[#16A34A]">
          <Eye className="h-[14px] w-[14px]" />
        </BotonAccion>
        <BotonAccion titulo="Editar" onClick={alEditar} color="text-[#16A34A]">
          <Pencil className="h-[14px] w-[14px]" />
        </BotonAccion>
        <BotonAccion
          titulo="Eliminar"
          onClick={alEliminar}
          color="text-[#EF4444]"
          borde="border-[#FECACA]"
        >
          <Trash2 className="h-[14px] w-[14px]" />
        </BotonAccion>
      </div>
    </article>
  );
}

interface BotonAccionProps {
  titulo: string;
  onClick: () => void;
  color: string;
  borde?: string;
  children: React.ReactNode;
}

function BotonAccion({
  titulo,
  onClick,
  color,
  borde = 'border-[#E5E7EB]',
  children,
}: BotonAccionProps) {
  return (
    <button
      type="button"
      title={titulo}
      aria-label={titulo}
      onClick={onClick}
      className={`flex h-7 w-7 items-center justify-center rounded-md border bg-white transition hover:bg-[#F9FAFB] ${borde} ${color}`}
    >
      {children}
    </button>
  );
}
