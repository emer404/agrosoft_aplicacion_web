import { Archive, HandCoins, Pencil, Trash2 } from 'lucide-react';

import type { Perrito } from '../../api/perritos/perritosTypes';
import Insignia from '../agro/Insignia';
import { Boton } from '../agro/Modal';
import { TONO_ESTADO_PERRITO, edadTexto, precioCop } from './utilidades';

interface Props {
  perrito: Perrito;
  alVender: () => void;
  alEditar: () => void;
  alEliminar: () => void;
}

export default function TarjetaPerrito({
  perrito,
  alVender,
  alEditar,
  alEliminar,
}: Props) {
  const vendido = perrito.estado === 'Vendido';

  return (
    <article className="flex flex-col rounded-xl border border-[#E5E7EB] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-[16px] font-bold text-[#0B291A]">
            {perrito.nombre}
          </h3>
          <p className="truncate text-[12.5px] text-[#4B6B5A]">
            {perrito.raza} · {perrito.sexo}
          </p>
        </div>
        <Insignia texto={perrito.estado} tono={TONO_ESTADO_PERRITO[perrito.estado]} />
      </div>

      <p className="mt-3 text-[22px] font-bold leading-none text-[#111827]">
        {precioCop(perrito.precio)}
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[12.5px]">
        <dt className="text-[#6B7280]">Edad</dt>
        <dd className="text-right font-medium text-[#111827]">
          {edadTexto(perrito.edadSemanas, perrito.edadMeses)}
        </dd>
        {perrito.color && (
          <>
            <dt className="text-[#6B7280]">Color</dt>
            <dd className="truncate text-right font-medium text-[#111827]">{perrito.color}</dd>
          </>
        )}
        {perrito.pesoKg !== null && (
          <>
            <dt className="text-[#6B7280]">Peso</dt>
            <dd className="text-right font-medium text-[#111827]">
              {perrito.pesoKg.toLocaleString('es-CO')} kg
            </dd>
          </>
        )}
        {perrito.microchip && (
          <>
            <dt className="text-[#6B7280]">Microchip</dt>
            <dd className="text-right font-mono text-[11.5px] text-[#111827]">
              {perrito.microchip}
            </dd>
          </>
        )}
      </dl>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Insignia
          texto={perrito.vacunado ? 'Vacunado' : 'Sin vacunas'}
          tono={perrito.vacunado ? 'azul' : 'gris'}
        />
        <Insignia
          texto={perrito.desparasitado ? 'Desparasitado' : 'Sin desparasitar'}
          tono={perrito.desparasitado ? 'azul' : 'gris'}
        />
      </div>

      {perrito.descripcion && (
        <p className="mt-3 line-clamp-2 text-[12.5px] text-[#4B5563]">
          {perrito.descripcion}
        </p>
      )}

      <div className="mt-auto flex items-center gap-2 pt-4">
        {!vendido && (
          <Boton onClick={alVender} className="flex-1">
            <HandCoins className="h-[15px] w-[15px]" /> Vender
          </Boton>
        )}
        <Boton
          estilo="secundario"
          onClick={alEditar}
          aria-label={`Editar ${perrito.nombre}`}
          title="Editar"
          className={vendido ? 'flex-1' : ''}
        >
          <Pencil className="h-[14px] w-[14px]" />
          {vendido && 'Editar'}
        </Boton>
        {!vendido && (
          <Boton
            estilo="secundario"
            onClick={alEliminar}
            aria-label={`Eliminar ${perrito.nombre}`}
            title="Eliminar"
            className="text-[#DC2626]"
          >
            <Trash2 className="h-[14px] w-[14px]" />
          </Boton>
        )}
      </div>
      {vendido && (
        <p className="mt-2 flex items-center gap-1 text-[11.5px] text-[#6B7280]">
          <Archive className="h-3 w-3" /> Vendido: se conserva en el historial.
        </p>
      )}
    </article>
  );
}
