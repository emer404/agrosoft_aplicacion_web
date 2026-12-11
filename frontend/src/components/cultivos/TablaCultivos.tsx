import { MapPin, Pencil, Tag, Trash2, Eye } from 'lucide-react';
import type { ReactNode } from 'react';

import type { Cultivo } from '../../api/cultivos/cultivosTypes';
import Insignia from '../agro/Insignia';
import { colorCultivo, fechaIso, iniciales, numero } from '../agro/utilidades';

const ENCABEZADOS = [
  'Cultivo',
  'Tipo / Variedad',
  'Lote',
  'Área',
  'Siembra',
  'Cosecha',
  'Estado',
  'Acciones',
];

interface Props {
  cultivos: Cultivo[];
  alVer: (cultivo: Cultivo) => void;
  alEditar: (cultivo: Cultivo) => void;
  alEliminar: (cultivo: Cultivo) => void;
}

/** Tabla de Cultivos con las mismas columnas que la app de escritorio. */
export default function TablaCultivos({
  cultivos,
  alVer,
  alEditar,
  alEliminar,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-collapse">
        <thead>
          <tr className="border-b border-[#E5E7EB]">
            {ENCABEZADOS.map((titulo, i) => (
              <th
                key={titulo}
                className={`h-11 px-3 text-[11.5px] font-bold uppercase tracking-wide text-[#6B7280] first:pl-5 last:pr-5 ${
                  i === ENCABEZADOS.length - 1 ? 'text-right' : 'text-left'
                }`}
              >
                {titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {cultivos.length === 0 && (
            <tr>
              <td
                colSpan={ENCABEZADOS.length}
                className="h-[72px] text-center text-[13px] text-[#9CA3AF]"
              >
                No se encontraron cultivos.
              </td>
            </tr>
          )}
          {cultivos.map((c) => (
            <tr
              key={c.id}
              className="h-[60px] border-b border-[#F0F1F3] transition last:border-0 hover:bg-[#F9FAFB]"
            >
              <td className="px-3 pl-5">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[7px] text-[12px] font-bold text-white"
                    style={{ backgroundColor: colorCultivo(c.tipoCultivo) }}
                  >
                    {iniciales(c.nombreCultivo)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[#111827]">
                      {c.nombreCultivo}
                    </p>
                    <p className="truncate text-[11.5px] text-[#6B7280]">
                      {c.responsable || '—'}
                    </p>
                  </div>
                </div>
              </td>
              <td className="px-3">
                <p className="text-[13px] text-[#374151]">{c.tipoCultivo}</p>
                <p className="text-[11.5px] text-[#6B7280]">
                  {c.variedad || '—'}
                </p>
              </td>
              <td className="px-3">
                <span className="flex items-center gap-1.5 text-[13px] text-[#374151]">
                  <span className="text-[#9CA3AF]">
                    <MapPin className="h-[13px] w-[13px]" />
                  </span>
                  {c.loteNombre || `Lote ${c.loteId}`}
                  {c.loteEliminado && (
                    <span className="rounded bg-[#FEE2E2] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#B91C1C]">
                      Eliminado
                    </span>
                  )}
                </span>
              </td>
              <td className="px-3">
                <span className="flex items-center gap-1.5 text-[13px] text-[#374151]">
                  <span className="text-[#9CA3AF]">
                    <Tag className="h-[13px] w-[13px]" />
                  </span>
                  {c.areaSembrada !== null && c.areaSembrada !== undefined
                    ? `${numero(c.areaSembrada)} ha`
                    : '—'}
                </span>
              </td>
              <td className="px-3 text-[13px] text-[#374151]">
                {fechaIso(c.fechaSiembra)}
              </td>
              <td className="px-3 text-[13px] text-[#374151]">
                {fechaIso(c.fechaFinalizacion)}
              </td>
              <td className="px-3">
                <Insignia texto={c.estado} />
              </td>
              <td className="px-3 pr-5">
                <div className="flex justify-end gap-1.5">
                  <BotonAccion
                    titulo="Ver"
                    onClick={() => alVer(c)}
                    color="text-[#16A34A]"
                  >
                    <Eye className="h-[14px] w-[14px]" />
                  </BotonAccion>
                  <BotonAccion
                    titulo="Editar"
                    onClick={() => alEditar(c)}
                    color="text-[#16A34A]"
                  >
                    <Pencil className="h-[14px] w-[14px]" />
                  </BotonAccion>
                  <BotonAccion
                    titulo="Eliminar"
                    onClick={() => alEliminar(c)}
                    color="text-[#EF4444]"
                    borde="border-[#FECACA]"
                  >
                    <Trash2 className="h-[14px] w-[14px]" />
                  </BotonAccion>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface BotonAccionProps {
  titulo: string;
  onClick: () => void;
  color: string;
  borde?: string;
  children: ReactNode;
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
      onClick={onClick}
      className={`flex h-7 w-7 items-center justify-center rounded-md border bg-white transition hover:bg-[#F9FAFB] ${borde} ${color}`}
    >
      {children}
    </button>
  );
}
