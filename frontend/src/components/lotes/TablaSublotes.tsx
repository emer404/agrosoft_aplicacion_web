import { Pencil, Trash2 } from 'lucide-react';

import type { Sublote } from '../../api/sublotes/sublotesTypes';
import Insignia from '../agro/Insignia';
import { numero } from '../agro/utilidades';

const COLUMNAS = [
  'Nombre',
  'Área',
  'Cultivo',
  'Estado',
  'Siembra',
  'Responsable',
];

interface Props {
  sublotes: Sublote[];
  alEditar?: (sublote: Sublote) => void;
  alEliminar?: (sublote: Sublote) => void;
}

/** Tabla de sublotes: Nombre, Área, Cultivo, Estado, Siembra, Responsable (+ acciones). */
export default function TablaSublotes({
  sublotes,
  alEditar,
  alEliminar,
}: Props) {
  const conAcciones = Boolean(alEditar || alEliminar);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] border-collapse">
        <thead>
          <tr className="border-b border-[#E5E7EB]">
            {COLUMNAS.map((c) => (
              <th
                key={c}
                className="h-[38px] px-3 text-left text-[11.5px] font-bold text-[#6B7280] first:pl-4"
              >
                {c}
              </th>
            ))}
            {conAcciones && <th className="w-24" />}
          </tr>
        </thead>
        <tbody>
          {sublotes.length === 0 && (
            <tr>
              <td
                colSpan={COLUMNAS.length + (conAcciones ? 1 : 0)}
                className="h-16 text-center text-[13px] text-[#9CA3AF]"
              >
                Este lote no tiene sublotes.
              </td>
            </tr>
          )}
          {sublotes.map((s) => (
            <tr
              key={s.id}
              className="h-[46px] border-b border-[#F0F1F3] last:border-0 hover:bg-[#F9FAFB]"
            >
              <td className="px-3 pl-4 text-[13px] font-bold text-[#111827]">
                {s.nombre}
              </td>
              <td className="px-3 text-[13px] text-[#374151]">
                {numero(s.areaHa)} ha
              </td>
              <td className="px-3 text-[13px] text-[#374151]">
                {s.cultivo || 'Sin cultivo'}
              </td>
              <td className="px-3">
                <Insignia texto={s.estado} />
              </td>
              <td className="px-3 text-[13px] text-[#374151]">
                {s.fechaSiembra ? String(s.fechaSiembra).substring(0, 10) : '–'}
              </td>
              <td className="px-3 text-[13px] text-[#374151]">
                {s.responsable || 'Sin asignar'}
              </td>
              {conAcciones && (
                <td className="px-3">
                  <div className="flex justify-end gap-1.5">
                    {alEditar && (
                      <button
                        type="button"
                        title="Editar"
                        onClick={() => alEditar(s)}
                        className="flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E7EB] bg-white text-[#16A34A] hover:bg-[#F9FAFB]"
                      >
                        <Pencil className="h-[13px] w-[13px]" />
                      </button>
                    )}
                    {alEliminar && (
                      <button
                        type="button"
                        title="Eliminar"
                        onClick={() => alEliminar(s)}
                        className="flex h-7 w-7 items-center justify-center rounded-md bg-[#EF4444] text-white hover:bg-[#DC2626]"
                      >
                        <Trash2 className="h-[13px] w-[13px]" />
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
