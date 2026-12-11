import { useState } from 'react';
import { Layers } from 'lucide-react';

import type { Lote } from '../../api/lotes/lotesTypes';
import type {
  CrearSubloteDto,
  Sublote,
} from '../../api/sublotes/sublotesTypes';
import { Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aFechaInput, aNumero, numero } from '../agro/utilidades';
import { ESTADOS_SUBLOTE } from '../lotes/constantes';

interface Props {
  abierto: boolean;
  lote: Lote;
  sublote: Sublote | null;
  sublotesDelLote: Sublote[];
  responsables: string[];
  alCerrar: () => void;
  alGuardar: (cuerpo: CrearSubloteDto) => Promise<void>;
}

interface Formulario {
  nombre: string;
  areaHa: string;
  fechaSiembra: string;
  responsable: string;
  estado: string;
}

type Errores = Partial<Record<keyof Formulario, string>>;

/**
 * "Agregar sublote" / "Editar sublote". Igual que en escritorio, la suma de las
 * áreas de los sublotes no puede superar el área del lote.
 */
export default function FormularioSublote({
  abierto,
  lote,
  sublote,
  sublotesDelLote,
  responsables,
  alCerrar,
  alGuardar,
}: Props) {
  const editando = Boolean(sublote?.id);
  const [datos, setDatos] = useState<Formulario>(() => ({
    nombre: sublote?.nombre ?? '',
    areaHa:
      sublote?.areaHa !== null && sublote?.areaHa !== undefined
        ? String(sublote.areaHa)
        : '',
    fechaSiembra: aFechaInput(sublote?.fechaSiembra),
    responsable: sublote?.responsable ?? '',
    estado: sublote?.estado || 'Activo',
  }));
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);

  const cambiar =
    (campo: keyof Formulario) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setDatos((d) => ({ ...d, [campo]: e.target.value }));
      setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const guardar = async () => {
    const er: Errores = {};
    if (!datos.nombre.trim()) er.nombre = 'Este campo es obligatorio.';
    const area = aNumero(datos.areaHa);
    if (area === null) er.areaHa = 'Este campo es obligatorio.';
    else if (Number.isNaN(area)) er.areaHa = 'Escribe un número válido.';
    else if (area < 0) er.areaHa = 'El valor no puede ser negativo.';
    else {
      const usado = sublotesDelLote
        .filter((s) => s.id !== sublote?.id)
        .reduce((total, s) => total + Number(s.areaHa ?? 0), 0);
      if (usado + area > Number(lote?.areaHa ?? 0) + 0.0001) {
        er.areaHa = `Supera el área del lote: ${numero(
          usado + area,
        )} de ${numero(lote?.areaHa)} ha.`;
      }
    }
    setErrores(er);
    if (Object.keys(er).length > 0) return;

    setGuardando(true);
    try {
      await alGuardar({
        nombre: datos.nombre.trim(),
        loteId: lote.id,
        areaHa: area as number,
        fechaSiembra: datos.fechaSiembra || null,
        responsable: datos.responsable.trim(),
        estado: datos.estado,
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto={abierto}
      titulo={editando ? 'Editar sublote' : 'Agregar sublote'}
      icono={<Layers className="h-4 w-4" />}
      alCerrar={alCerrar}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton onClick={guardar} disabled={guardando}>
            {guardando
              ? 'Guardando...'
              : editando
                ? 'Guardar cambios'
                : 'Guardar sublote'}
          </Boton>
        </>
      }
    >
      <p className="mb-4 text-[12.5px] text-[#6B7280]">
        Lote: <b className="text-[#111827]">{lote?.nombre}</b> ·{' '}
        {numero(lote?.areaHa)} ha
      </p>
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo
          etiqueta="Nombre del sublote"
          requerido
          error={errores.nombre}
        >
          <Entrada
            value={datos.nombre}
            onChange={cambiar('nombre')}
            placeholder="Ej: Sublote A"
            error={errores.nombre}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Área" requerido error={errores.areaHa}>
          <Entrada
            value={datos.areaHa}
            onChange={cambiar('areaHa')}
            placeholder="0.0 ha"
            inputMode="decimal"
            error={errores.areaHa}
          />
        </Campo>
        <Campo etiqueta="Fecha de siembra">
          <Entrada
            type="date"
            value={datos.fechaSiembra}
            onChange={cambiar('fechaSiembra')}
          />
        </Campo>
        <Campo etiqueta="Responsable">
          <Entrada
            value={datos.responsable}
            onChange={cambiar('responsable')}
            placeholder="Selecciona o escribe..."
            list="responsables-sublote"
          />
          <datalist id="responsables-sublote">
            {responsables.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </Campo>
        <Campo
          etiqueta="Estado"
          requerido
          completo
          ayuda="El cultivo del sublote se asigna desde el módulo Cultivos."
        >
          <Seleccion
            value={datos.estado}
            onChange={cambiar('estado')}
            opciones={ESTADOS_SUBLOTE}
          />
        </Campo>
      </div>
    </Modal>
  );
}
