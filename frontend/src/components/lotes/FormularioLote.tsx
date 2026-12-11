import { useState } from 'react';
import { Map } from 'lucide-react';

import type { CrearLoteDto, Lote } from '../../api/lotes/lotesTypes';
import { Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aNumero } from '../agro/utilidades';
import { ESTADOS_LOTE } from './constantes';

interface Props {
  abierto: boolean;
  lote: Lote | null;
  responsables: string[];
  alCerrar: () => void;
  alGuardar: (cuerpo: CrearLoteDto) => Promise<void>;
}

interface Formulario {
  nombre: string;
  ubicacion: string;
  areaHa: string;
  responsable: string;
  estado: string;
}

type Errores = Partial<Record<keyof Formulario, string>>;

/** "Agregar lote" / "Editar lote": mismos campos que en escritorio. */
export default function FormularioLote({
  abierto,
  lote,
  responsables,
  alCerrar,
  alGuardar,
}: Props) {
  const editando = Boolean(lote?.id);
  const [datos, setDatos] = useState<Formulario>(() => ({
    nombre: lote?.nombre ?? '',
    ubicacion: lote?.ubicacion ?? '',
    areaHa:
      lote?.areaHa !== null && lote?.areaHa !== undefined
        ? String(lote.areaHa)
        : '',
    responsable: lote?.responsable ?? '',
    estado: lote?.estado || 'Activo',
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
    setErrores(er);
    if (Object.keys(er).length > 0) return;

    setGuardando(true);
    try {
      await alGuardar({
        nombre: datos.nombre.trim(),
        ubicacion: datos.ubicacion.trim(),
        areaHa: area as number,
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
      titulo={editando ? 'Editar lote' : 'Agregar lote'}
      icono={<Map className="h-4 w-4" />}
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
                : 'Guardar lote'}
          </Boton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo etiqueta="Nombre del lote" requerido error={errores.nombre}>
          <Entrada
            value={datos.nombre}
            onChange={cambiar('nombre')}
            placeholder="Ej: Lote Norte"
            error={errores.nombre}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Ubicación">
          <Entrada
            value={datos.ubicacion}
            onChange={cambiar('ubicacion')}
            placeholder="Ej: Vereda El Rosal, km 3"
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
        <Campo etiqueta="Responsable">
          <Entrada
            value={datos.responsable}
            onChange={cambiar('responsable')}
            placeholder="Selecciona o escribe..."
            list="responsables-lote"
          />
          <datalist id="responsables-lote">
            {responsables.map((r) => (
              <option key={r} value={r} />
            ))}
          </datalist>
        </Campo>
        <Campo etiqueta="Estado" requerido completo>
          <Seleccion
            value={datos.estado}
            onChange={cambiar('estado')}
            opciones={ESTADOS_LOTE}
          />
        </Campo>
      </div>
    </Modal>
  );
}
