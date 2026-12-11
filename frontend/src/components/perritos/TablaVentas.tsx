import { Ban } from 'lucide-react';

import type { VentaPerrito } from '../../api/perritos/perritosTypes';
import Insignia from '../agro/Insignia';
import { fechaHoraColombia, precioCop } from './utilidades';

interface Props {
  ventas: VentaPerrito[];
  alAnular: (venta: VentaPerrito) => void;
}

/** Historial de ventas de perritos. */
export default function TablaVentas({ ventas, alAnular }: Props) {
  if (ventas.length === 0) {
    return (
      <p className="py-10 text-center text-[13px] text-[#9CA3AF]">
        Aún no hay ventas registradas.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-white shadow-sm">
      <table className="w-full min-w-[760px] text-left text-[13px]">
        <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11.5px] uppercase tracking-wide text-[#6B7280]">
          <tr>
            <th className="px-4 py-3 font-semibold">Fecha</th>
            <th className="px-4 py-3 font-semibold">Perrito</th>
            <th className="px-4 py-3 font-semibold">Comprador</th>
            <th className="px-4 py-3 font-semibold">Pago</th>
            <th className="px-4 py-3 text-right font-semibold">Precio</th>
            <th className="px-4 py-3 font-semibold">Estado</th>
            <th className="px-4 py-3" aria-label="Acciones" />
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3F4F6]">
          {ventas.map((venta) => (
            <tr key={venta.id} className={venta.estado === 'Anulada' ? 'text-[#9CA3AF]' : ''}>
              <td className="whitespace-nowrap px-4 py-3">{fechaHoraColombia(venta.fechaVenta)}</td>
              <td className="px-4 py-3">
                <span className="font-semibold text-[#111827]">
                  {venta.perrito?.nombre ?? `#${venta.perritoId}`}
                </span>
                {venta.perrito && (
                  <span className="block text-[11.5px] text-[#6B7280]">{venta.perrito.raza}</span>
                )}
              </td>
              <td className="px-4 py-3">
                {venta.comprador.nombre}
                <span className="block text-[11.5px] text-[#6B7280]">
                  Doc. {venta.comprador.documento}
                  {venta.comprador.telefono ? ` · ${venta.comprador.telefono}` : ''}
                </span>
              </td>
              <td className="px-4 py-3">{venta.metodoPago}</td>
              <td className="whitespace-nowrap px-4 py-3 text-right font-semibold">
                {precioCop(venta.precioVenta)}
              </td>
              <td className="px-4 py-3">
                <Insignia
                  texto={venta.estado}
                  tono={venta.estado === 'Completada' ? 'verde' : 'rojo'}
                />
                {venta.estado === 'Anulada' && venta.motivoAnulacion && (
                  <span
                    className="mt-1 block max-w-[180px] truncate text-[11px]"
                    title={venta.motivoAnulacion}
                  >
                    {venta.motivoAnulacion}
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                {venta.estado === 'Completada' && (
                  <button
                    type="button"
                    onClick={() => alAnular(venta)}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-semibold text-[#DC2626] hover:bg-red-50"
                  >
                    <Ban className="h-3.5 w-3.5" /> Anular
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
