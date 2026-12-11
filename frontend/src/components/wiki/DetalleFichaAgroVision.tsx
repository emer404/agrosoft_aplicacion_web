import { useEffect, useState } from 'react';
import { AlertTriangle, Download, Globe } from 'lucide-react';

import { obtenerReglaZonaAgroVision } from '../../api/agrovision/agroVisionApi';
import type {
  FichaAgroVision,
  ReglaZonaAgroVision,
} from '../../api/agrovision/agroVisionTypes';
import {
  ETIQUETA_TIPO_FICHA,
  FUENTE_AGROVISION,
  TIPO_EPA_DESDE_FICHA,
} from '../../api/agrovision/agroVisionTypes';
import CuadriculaDatos from '../agro/CuadriculaDatos';
import Insignia from '../agro/Insignia';
import Modal, { Boton } from '../agro/Modal';

interface Props {
  ficha: FichaAgroVision | null;
  alCerrar: () => void;
  alImportar: (ficha: FichaAgroVision) => void;
}

type EstadoRegla =
  | { estado: 'sin-regla' }
  | { estado: 'cargando' }
  | { estado: 'error'; mensaje: string }
  | { estado: 'ok'; regla: ReglaZonaAgroVision };

/**
 * Deriva el parametro `tipo` de /zone-rules desde la clave de la ficha.
 * Ej.: "Enfermedad_Roya" -> "roya". La API exige ^[a-z0-9_-]{2,50}$.
 */
function tipoZonaDesdeFicha(ficha: FichaAgroVision): string | null {
  const desdeClave = ficha.clave?.split('_').pop() ?? '';
  const limpio = desdeClave
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  if (limpio.length >= 2 && limpio.length <= 50) return limpio;
  return null;
}

/**
 * Detalle completo de una ficha externa de AgroVision. La regla de zona
 * de vigilancia es un dato adicional opcional: si AgroVision no tiene
 * una regla activa para el tipo responde 204 y el detalle se muestra
 * sin ella, sin romper la ficha.
 */
export default function DetalleFichaAgroVision({
  ficha,
  alCerrar,
  alImportar,
}: Props) {
  const [regla, setRegla] = useState<EstadoRegla>({ estado: 'sin-regla' });

  const esZona = ficha?.tipo === 'enfermedad' || ficha?.tipo === 'plaga';
  const tipoZona = ficha && esZona ? tipoZonaDesdeFicha(ficha) : null;

  useEffect(() => {
    if (!esZona || !tipoZona) return undefined;

    let activo = true;
    obtenerReglaZonaAgroVision(tipoZona)
      .then((datos) => {
        if (!activo) return;
        setRegla(
          datos ? { estado: 'ok', regla: datos } : { estado: 'sin-regla' },
        );
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setRegla({
          estado: 'error',
          mensaje:
            e instanceof Error
              ? e.message
              : 'No se pudo cargar la regla de zona.',
        });
      });
    return () => {
      activo = false;
    };
  }, [esZona, tipoZona]);

  if (!ficha) return null;

  const puedeImportar = Boolean(TIPO_EPA_DESDE_FICHA[ficha.tipo]);

  const datos: Array<[string, string | null | undefined]> = [
    ['Clave', ficha.clave],
    ['Tipo', ETIQUETA_TIPO_FICHA[ficha.tipo] ?? ficha.tipo],
    ['Cultivo', ficha.cultivo],
    ['Nombre científico', ficha.nombreCientifico],
    [
      'Órganos afectados',
      ficha.organosAfectados?.length ? ficha.organosAfectados.join(', ') : null,
    ],
    ['Hospederos', ficha.hospederos?.length ? ficha.hospederos.join(', ') : null],
    ['Sinónimos', ficha.sinonimos?.length ? ficha.sinonimos.join(', ') : null],
    [
      'Modelo',
      ficha.modelo
        ? `${ficha.modelo.clase} (desde ${ficha.modelo.desdeVersion})`
        : null,
    ],
  ];

  return (
    <Modal
      abierto
      titulo={ficha.nombreComun}
      icono={<Globe className="h-4 w-4" />}
      alCerrar={alCerrar}
      ancho={640}
      pie={
        <>
          <Boton estilo="secundario" onClick={alCerrar}>
            Cerrar
          </Boton>
          {puedeImportar && (
            <Boton onClick={() => alImportar(ficha)}>
              <Download className="h-[15px] w-[15px]" /> Importar como EPA local
            </Boton>
          )}
        </>
      }
    >
      {!ficha.avalada && (
        <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12.5px] leading-relaxed text-amber-800">
          <AlertTriangle className="mt-[1px] h-[15px] w-[15px] shrink-0" />
          <span>
            Ficha <b>no revisada por un agrónomo</b>: trátala como información
            de apoyo. AgroVision solo publica medidas de contención y protocolo
            químico en fichas avaladas.
          </span>
        </div>
      )}

      {ficha.fotoUrl && (
        <a
          href={ficha.fotoUrl}
          target="_blank"
          rel="noreferrer"
          className="mb-4 block overflow-hidden rounded-xl border border-[#F0F1F3] bg-[#F9FAFB]"
          title="Abrir foto en una pestaña nueva"
        >
          <img
            src={ficha.fotoUrl}
            alt={ficha.nombreComun}
            className="max-h-[260px] w-full object-cover"
          />
        </a>
      )}

      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        <span className="rounded-full bg-[#F3F4F6] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[#4B5563]">
          {ETIQUETA_TIPO_FICHA[ficha.tipo] ?? ficha.tipo}
        </span>
        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
          AgroVision · externa
        </span>
        {ficha.avalada ? (
          <Insignia texto="Avalada" tono="verde" />
        ) : (
          <Insignia texto="Sin aval" tono="ambar" />
        )}
      </div>

      <CuadriculaDatos datos={datos} />

      {[
        ['Descripción', ficha.descripcion],
        ['Síntomas', ficha.sintomas],
        ...(ficha.avalada
          ? ([
              ['Medidas de contención', ficha.medidasContencion],
              ['Protocolo químico', ficha.protocoloQuimico],
            ] as Array<[string, string | null]>)
          : []),
      ].map(([titulo, texto]) =>
        texto ? (
          <section key={titulo} className="mt-4">
            <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">
              {titulo}
            </h4>
            <p className="whitespace-pre-line rounded-lg border border-[#F0F1F3] bg-[#F9FAFB] px-3.5 py-2.5 text-[13px] leading-relaxed text-[#374151]">
              {texto}
            </p>
          </section>
        ) : null,
      )}

      {esZona && <SeccionReglaZona estado={regla} />}

      <p className="mt-4 border-t border-[#F0F1F3] pt-3 text-[11.5px] leading-relaxed text-[#9CA3AF]">
        Fuente: {FUENTE_AGROVISION}. Ficha externa «{ficha.clave}» de solo
        lectura; al importarla se crea una copia local editable en esta wiki.
      </p>
    </Modal>
  );
}

function SeccionReglaZona({ estado }: { estado: EstadoRegla }) {
  return (
    <section className="mt-4">
      <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[#9CA3AF]">
        Regla de zona de vigilancia
      </h4>

      {estado.estado === 'cargando' && (
        <p className="rounded-lg border border-[#F0F1F3] bg-[#F9FAFB] px-3.5 py-2.5 text-[12.5px] text-[#6B7280]">
          Consultando la regla de zona en AgroVision…
        </p>
      )}

      {estado.estado === 'error' && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-[12.5px] text-amber-800">
          {estado.mensaje} La ficha se muestra sin la regla de zona.
        </p>
      )}

      {estado.estado === 'sin-regla' && (
        <p className="rounded-lg border border-[#F0F1F3] bg-[#F9FAFB] px-3.5 py-2.5 text-[12.5px] text-[#6B7280]">
          AgroVision no tiene una regla de zona activa para este tipo.
        </p>
      )}

      {estado.estado === 'ok' && (
        <div className="overflow-hidden rounded-lg border border-[#F0F1F3]">
          <p className="border-b border-[#F0F1F3] bg-[#F9FAFB] px-3.5 py-2 text-[12px] text-[#4B5563]">
            «{estado.regla.tipoEnfermedad}» · versión {estado.regla.version} ·{' '}
            {estado.regla.calibrada ? (
              <span className="font-semibold text-[#15803D]">calibrada</span>
            ) : (
              <span className="font-semibold text-[#B45309]">sin calibrar</span>
            )}
          </p>
          <table className="w-full text-left text-[12.5px]">
            <thead>
              <tr className="text-[11px] uppercase tracking-wide text-[#9CA3AF]">
                <th className="px-3.5 py-2 font-bold">Orden</th>
                <th className="px-3.5 py-2 font-bold">Sev. máx.</th>
                <th className="px-3.5 py-2 font-bold">Inc. máx.</th>
                <th className="px-3.5 py-2 font-bold">Radio (m)</th>
              </tr>
            </thead>
            <tbody>
              {estado.regla.filas.map((fila) => (
                <tr key={fila.orden} className="border-t border-[#F0F1F3]">
                  <td className="px-3.5 py-2 font-semibold text-[#111827]">
                    {fila.orden}
                  </td>
                  <td className="px-3.5 py-2 text-[#374151]">{fila.sevMax}</td>
                  <td className="px-3.5 py-2 text-[#374151]">{fila.incMax}</td>
                  <td className="px-3.5 py-2 text-[#374151]">
                    {fila.radioMinM}–{fila.radioMaxM}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
