import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';

import { Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aNumero } from '../agro/utilidades';
import type { ClaveIcono, TipoSensor } from '../../pages/iot/iotDatos';

const VACIOS = {
  nombre: '',
  unidad: '°C',
  minimo: '',
  maximo: '',
  icono: 'temperatura' as ClaveIcono,
};

type Formulario = typeof VACIOS;
type Errores = Partial<Record<keyof Formulario, string>>;

const UNIDADES = ['°C', '%', 'pH', 'hPa', 'lux', 'm/s'];

/** Las unidades conocidas también definen el icono del tipo de sensor. */
const ICONO_POR_UNIDAD: Record<string, ClaveIcono> = {
  '°C': 'temperatura',
  '%': 'suelo',
  pH: 'ph',
  hPa: 'presion',
  lux: 'ambiental',
  'm/s': 'ambiental',
};

interface Props {
  abierto: boolean;
  tipo: TipoSensor | null;
  alCerrar: () => void;
  alGuardar: (datos: Omit<TipoSensor, 'id'>, id?: string) => void;
}

/** "Agregar tipo" / "Editar tipo": nombre, unidad y rango válido de medición. */
export default function FormularioTipoSensor({
  abierto,
  tipo,
  alCerrar,
  alGuardar,
}: Props) {
  const editando = Boolean(tipo);

  const [datos, setDatos] = useState<Formulario>(() =>
    tipo
      ? {
          nombre: tipo.nombre,
          unidad: tipo.unidad,
          minimo: String(tipo.minimo),
          maximo: String(tipo.maximo),
          icono: tipo.icono,
        }
      : VACIOS,
  );
  const [errores, setErrores] = useState<Errores>({});

  const cambiar = (campo: keyof Formulario) => (valor: string) => {
    setDatos((d) => ({
      ...d,
      [campo]: valor,
      ...(campo === 'unidad'
        ? { icono: ICONO_POR_UNIDAD[valor] ?? 'temperatura' }
        : {}),
    }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  };

  const validar = (): boolean => {
    const er: Errores = {};
    if (!datos.nombre.trim()) er.nombre = 'Este campo es obligatorio.';
    if (!datos.unidad.trim()) er.unidad = 'Este campo es obligatorio.';

    const minimo = aNumero(datos.minimo);
    const maximo = aNumero(datos.maximo);

    if (minimo === null) er.minimo = 'Este campo es obligatorio.';
    else if (Number.isNaN(minimo)) er.minimo = 'Escribe un número válido.';

    if (maximo === null) er.maximo = 'Este campo es obligatorio.';
    else if (Number.isNaN(maximo)) er.maximo = 'Escribe un número válido.';

    if (
      minimo !== null &&
      maximo !== null &&
      !Number.isNaN(minimo) &&
      !Number.isNaN(maximo) &&
      minimo >= maximo
    ) {
      er.maximo = 'El máximo debe ser mayor que el mínimo.';
    }

    setErrores(er);
    return Object.keys(er).length === 0;
  };

  const guardar = () => {
    if (!validar()) return;
    alGuardar(
      {
        nombre: datos.nombre.trim(),
        unidad: datos.unidad.trim(),
        minimo: aNumero(datos.minimo) as number,
        maximo: aNumero(datos.maximo) as number,
        icono: datos.icono,
      },
      tipo?.id,
    );
  };

  return (
    <Modal
      abierto={abierto}
      titulo={editando ? 'Editar tipo de sensor' : 'Agregar tipo de sensor'}
      icono={<SlidersHorizontal className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={520}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton onClick={guardar}>
            {editando ? 'Guardar cambios' : 'Agregar tipo'}
          </Boton>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo etiqueta="Nombre del tipo" requerido error={errores.nombre} completo>
          <Entrada
            value={datos.nombre}
            onChange={(e) => cambiar('nombre')(e.target.value)}
            placeholder="Ej: Humedad del suelo"
            error={errores.nombre}
            autoFocus
          />
        </Campo>
        <Campo etiqueta="Unidad" requerido error={errores.unidad}>
          <Seleccion
            value={datos.unidad}
            onChange={(e) => cambiar('unidad')(e.target.value)}
            error={errores.unidad}
            opciones={UNIDADES}
          />
        </Campo>
        <Campo etiqueta="Valor mínimo" requerido error={errores.minimo}>
          <Entrada
            value={datos.minimo}
            onChange={(e) => cambiar('minimo')(e.target.value)}
            placeholder="Ej: 35"
            inputMode="decimal"
            error={errores.minimo}
          />
        </Campo>
        <Campo etiqueta="Valor máximo" requerido error={errores.maximo}>
          <Entrada
            value={datos.maximo}
            onChange={(e) => cambiar('maximo')(e.target.value)}
            placeholder="Ej: 80"
            inputMode="decimal"
            error={errores.maximo}
          />
        </Campo>
      </div>
    </Modal>
  );
}
