interface Props {
  datos: Array<[string, string | null | undefined]>;
}

/** Cuadrícula de dos columnas con los datos de un registro. */
export default function CuadriculaDatos({ datos }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {datos.map(([etiqueta, valor]) => (
        <div
          key={etiqueta}
          className="rounded-lg border border-[#F0F1F3] bg-[#F9FAFB] px-3.5 py-2.5"
        >
          <p className="text-[10.5px] font-bold uppercase tracking-wide text-[#9CA3AF]">
            {etiqueta}
          </p>
          <p className="mt-1 truncate text-[14px] font-bold text-[#111827]">
            {valor || '—'}
          </p>
        </div>
      ))}
    </div>
  );
}
