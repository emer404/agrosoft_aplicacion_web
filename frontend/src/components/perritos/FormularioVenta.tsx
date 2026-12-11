import { useState } from 'react';
import { AlertTriangle, HandCoins } from 'lucide-react';

import {
  EDAD_MINIMA_VENTA_SEMANAS,
  METODOS_PAGO,
  type Perrito,
  type VenderPerritoDto,
} from '../../api/perritos/perritosTypes';
import { AreaTexto, Campo, Entrada, Seleccion } from '../agro/Campo';
import Modal, { Boton } from '../agro/Modal';
import { aNumero } from '../agro/utilidades';
import { edadTexto, precioCop } from './utilidades';

interface Props {
  perrito: Perrito;
  alCerrar: () => void;
  alVender: (cuerpo: VenderPerritoDto) => Promise<void>;
}

interface Formulario {
  compradorNombre: string;
  compradorDocumento: string;
  compradorTelefono: string;
  compradorCorreo: string;
  precioVenta: string;
  metodoPago: string;
  observaciones: string;
}

type Errores = Partial<Record<keyof Formulario, string>>;

const OBLIGATORIO = 'Este campo es obligatorio.';

/** Registrar la venta de un perrito. */
export default function FormularioVenta({ perrito, alCerrar, alVender }: Props) {
  const muyJoven = perrito.edadSemanas < EDAD_MINIMA_VENTA_SEMANAS;

  const [datos, setDatos] = useState<Formulario>({
    compradorNombre: '',
    compradorDocumento: '',
    compradorTelefono: '',
    compradorCorreo: '',
    precioVenta: String(perrito.precio),
    metodoPago: '',
    observaciones: '',
  });
  const [errores, setErrores] = useState<Errores>({});
  const [guardando, setGuardando] = useState(false);
  const [errorServidor, setErrorServidor] = useState('');

  const cambiar =
    (campo: keyof Formulario) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
    ) => {
      setDatos((d) => ({ ...d, [campo]: e.target.value }));
      setErrores((er) => ({ ...er, [campo]: undefined }));
    };

  const vender = async () => {
    const er: Errores = {};
    if (!datos.compradorNombre.trim()) er.compradorNombre = OBLIGATORIO;
    if (!datos.compradorDocumento.trim()) er.compradorDocumento = OBLIGATORIO;
    if (!datos.metodoPago) er.metodoPago = OBLIGATORIO;
    const correo = datos.compradorCorreo.trim();
    if (correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo))
      er.compradorCorreo = 'Escribe un correo válido.';
    const precio = aNumero(datos.precioVenta);
    if (precio === null) er.precioVenta = OBLIGATORIO;
    else if (Number.isNaN(precio) || precio < 0)
      er.precioVenta = 'Escribe un precio válido.';

    setErrores(er);
    if (Object.keys(er).length > 0) return;

    const cuerpo: VenderPerritoDto = {
      perritoId: perrito.id,
      compradorNombre: datos.compradorNombre.trim(),
      compradorDocumento: datos.compradorDocumento.trim(),
      metodoPago: datos.metodoPago as VenderPerritoDto['metodoPago'],
      precioVenta: Math.round((precio as number) * 100) / 100,
    };
    if (datos.compradorTelefono.trim()) cuerpo.compradorTelefono = datos.compradorTelefono.trim();
    if (correo) cuerpo.compradorCorreo = correo;
    if (datos.observaciones.trim()) cuerpo.observaciones = datos.observaciones.trim();

    setGuardando(true);
    setErrorServidor('');
    try {
      await alVender(cuerpo);
    } catch (e) {
      setErrorServidor(e instanceof Error ? e.message : 'Ocurrió un error.');
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Modal
      abierto
      titulo={`Vender a ${perrito.nombre}`}
      icono={<HandCoins className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={560}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton onClick={vender} disabled={guardando || muyJoven}>
            {guardando ? 'Registrando...' : 'Registrar venta'}
          </Boton>
        </>
      }
    >
      {errorServidor && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
          {errorServidor}
        </div>
      )}

      <div className="mb-4 rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] px-4 py-3 text-[13px] text-[#374151]">
        <p className="font-bold text-[#111827]">
          {perrito.nombre} · {perrito.raza}
        </p>
        <p className="mt-0.5">
          {perrito.sexo} · {edadTexto(perrito.edadSemanas, perrito.edadMeses)} ·
          Precio publicado {precioCop(perrito.precio)}
        </p>
      </div>

      {muyJoven && (
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            {perrito.nombre} tiene {perrito.edadSemanas} semanas. Un cachorro
            solo puede venderse a partir de las {EDAD_MINIMA_VENTA_SEMANAS}{' '}
            semanas.
          </span>
        </div>
      )}

      <fieldset disabled={muyJoven} className="grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2">
        <Campo etiqueta="Nombre del comprador" requerido error={errores.compradorNombre}>
          <Entrada
            value={datos.compradorNombre}
            onChange={cambiar('compradorNombre')}
            maxLength={120}
            error={errores.compradorNombre}
            autoFocus={!muyJoven}
          />
        </Campo>
        <Campo etiqueta="Documento" requerido error={errores.compradorDocumento}>
          <Entrada
            value={datos.compradorDocumento}
            onChange={cambiar('compradorDocumento')}
            maxLength={30}
            error={errores.compradorDocumento}
          />
        </Campo>
        <Campo etiqueta="Teléfono">
          <Entrada
            value={datos.compradorTelefono}
            onChange={cambiar('compradorTelefono')}
            inputMode="tel"
            maxLength={30}
          />
        </Campo>
        <Campo etiqueta="Correo" error={errores.compradorCorreo}>
          <Entrada
            type="email"
            value={datos.compradorCorreo}
            onChange={cambiar('compradorCorreo')}
            maxLength={120}
            error={errores.compradorCorreo}
          />
        </Campo>
        <Campo etiqueta="Precio de venta (COP)" requerido error={errores.precioVenta}>
          <Entrada
            value={datos.precioVenta}
            onChange={cambiar('precioVenta')}
            inputMode="decimal"
            error={errores.precioVenta}
          />
        </Campo>
        <Campo etiqueta="Método de pago" requerido error={errores.metodoPago}>
          <Seleccion
            value={datos.metodoPago}
            onChange={cambiar('metodoPago')}
            opciones={METODOS_PAGO}
            vacio="Selecciona..."
            error={errores.metodoPago}
          />
        </Campo>
        <Campo etiqueta="Observaciones" completo>
          <AreaTexto
            value={datos.observaciones}
            onChange={cambiar('observaciones')}
            maxLength={500}
          />
        </Campo>
      </fieldset>
    </Modal>
  );
}
