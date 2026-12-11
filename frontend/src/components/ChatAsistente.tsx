import { useEffect, useRef, useState } from 'react';
import { Leaf, Loader2, MessageCircle, Send, X } from 'lucide-react';
import { preguntarAlAsistente } from '../api/asistente/asistenteMutations';
import { CHAT_SESSION_KEY } from '../api/login/sesionAlmacen';
import { useUsuarioSesion } from '../api/login/useUsuarioSesion';

/* ── Paleta (misma del sidebar / topbar) ───────────────────── */
const PANEL_HEADER = 'bg-[#1a3028]';
const ACCENT = 'bg-[#22c55e]';
const BORDER = 'border-[#D1D5DB]';
const MUTED = 'text-[#7d8c86]';

interface Mensaje {
  id: number;
  rol: 'usuario' | 'asistente';
  texto: string;
}

const SALUDO: Mensaje = {
  id: 1,
  rol: 'asistente',
  texto:
    '¡Hola! Soy el asistente de Agrosoft. Pregúntame sobre insumos, almacenes, actividades, ventas o cómo usar el sistema.',
};

/**
 * Identificador de conversación del asistente, estable por sesión de usuario.
 *
 * Se guarda junto al id del usuario que lo creó: si en el mismo navegador
 * inicia sesión otra persona, el id anterior no se reutiliza (se genera uno
 * nuevo) para que no herede la memoria de n8n del usuario anterior. Al cerrar
 * sesión, `limpiarSesionLocal` borra la clave por completo.
 */
const obtenerSessionId = (usuarioId: number | undefined): string => {
  try {
    const guardado = localStorage.getItem(CHAT_SESSION_KEY);
    if (guardado) {
      const [duenio, ...resto] = guardado.split(':');
      const id = resto.join(':');
      if (id && (usuarioId === undefined || duenio === String(usuarioId))) {
        return guardado;
      }
    }
    const nueva =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `sesion-${Date.now()}`;
    const valor = usuarioId === undefined ? nueva : `${usuarioId}:${nueva}`;
    localStorage.setItem(CHAT_SESSION_KEY, valor);
    return valor;
  } catch {
    // Sin almacenamiento disponible: id efímero por carga de página, nunca
    // un valor fijo compartido entre usuarios/dispositivos.
    return typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `sesion-${Date.now()}-${Math.random()}`;
  }
};

export default function ChatAsistente() {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([SALUDO]);
  const [texto, setTexto] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const usuario = useUsuarioSesion();
  const sessionIdRef = useRef(obtenerSessionId(usuario?.id));
  const siguienteIdRef = useRef(2);
  const zonaMensajesRef = useRef<HTMLDivElement>(null);

  // Auto-scroll al final cuando llegan mensajes nuevos
  useEffect(() => {
    const contenedor = zonaMensajesRef.current;
    if (contenedor) contenedor.scrollTop = contenedor.scrollHeight;
  }, [mensajes, cargando, abierto]);

  const enviar = async () => {
    const pregunta = texto.trim();
    if (!pregunta || cargando) return;

    setTexto('');
    setError(null);
    setMensajes((prev) => [
      ...prev,
      { id: siguienteIdRef.current++, rol: 'usuario', texto: pregunta },
    ]);
    setCargando(true);

    try {
      const respuesta = await preguntarAlAsistente({
        pregunta,
        sessionId: sessionIdRef.current,
      });
      setMensajes((prev) => [
        ...prev,
        {
          id: siguienteIdRef.current++,
          rol: 'asistente',
          texto:
            respuesta.respuesta?.trim() ||
            'No obtuve una respuesta, intenta de nuevo.',
        },
      ]);
    } catch {
      setError('No pude contactar al asistente. Verifica que el backend esté corriendo en http://localhost:3000.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      {/* ── Botón flotante ─────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setAbierto((a) => !a)}
        aria-label={abierto ? 'Cerrar asistente' : 'Abrir asistente'}
        aria-expanded={abierto}
        className={`fixed bottom-[26px] right-[26px] z-[60] w-[56px] h-[56px] rounded-full ${ACCENT} text-white shadow-[0_8px_24px_rgba(34,197,94,0.40)] flex items-center justify-center transition-transform duration-200 hover:scale-105 active:scale-95`}
      >
        {abierto ? (
          <X className="w-[26px] h-[26px]" strokeWidth={2.2} />
        ) : (
          <MessageCircle className="w-[26px] h-[26px]" strokeWidth={2.1} />
        )}
      </button>

      {/* ── Panel de chat ──────────────────────────────────── */}
      {abierto && (
        <div
          role="dialog"
          aria-label="Asistente de Agrosoft"
          className="fixed bottom-[94px] right-[26px] z-[59] w-[360px] max-w-[calc(100vw-32px)] h-[520px] max-h-[calc(100vh-130px)] bg-white border border-[#D1D5DB] rounded-[14px] shadow-[0_16px_48px_rgba(0,0,0,0.18)] overflow-hidden flex flex-col animate-fadeIn"
        >
          {/* Header */}
          <div className={`flex items-center gap-[10px] px-[14px] py-[12px] ${PANEL_HEADER} text-white shrink-0`}>
            <div className={`w-[30px] h-[30px] rounded-[8px] ${ACCENT} flex items-center justify-center shrink-0`}>
              <Leaf className="w-[17px] h-[17px] text-white" strokeWidth={2.2} />
            </div>
            <div className="min-w-0">
              <p className="text-[13.5px] font-bold leading-none">
                Asistente Agrosoft
              </p>
              <span className={`block text-[11px] ${MUTED} leading-none mt-[5px]`}>
                Responde con IA · español
              </span>
            </div>
            <button
              type="button"
              onClick={() => setAbierto(false)}
              aria-label="Cerrar chat"
              className="ml-auto w-[28px] h-[28px] rounded-[6px] hover:bg-[#2d5240] flex items-center justify-center transition-colors"
            >
              <X className="w-[16px] h-[16px]" strokeWidth={2} />
            </button>
          </div>

          {/* Mensajes */}
          <div
            ref={zonaMensajesRef}
            className="flex-1 min-h-0 overflow-y-auto bg-[#f4f6f8] px-[14px] py-[14px] flex flex-col gap-[10px]"
          >
            {mensajes.map((mensaje) => (
              <div
                key={mensaje.id}
                className={`flex ${mensaje.rol === 'usuario' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-[12px] py-[9px] rounded-[12px] text-[13.5px] leading-[1.45] whitespace-pre-wrap break-words ${
                    mensaje.rol === 'usuario'
                      ? 'bg-[#2d5240] text-white rounded-br-[4px]'
                      : `bg-white border ${BORDER} text-[#1f2937] rounded-bl-[4px]`
                  }`}
                >
                  {mensaje.texto}
                </div>
              </div>
            ))}

            {cargando && (
              <div className="flex justify-start">
                <div className={`flex items-center gap-[7px] bg-white border ${BORDER} rounded-[12px] rounded-bl-[4px] px-[12px] py-[9px] text-[13px] ${MUTED}`}>
                  <Loader2 className="w-[14px] h-[14px] animate-spin" />
                  Pensando…
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-[12.5px] px-[12px] py-[8px] rounded-[8px]">
                {error}
              </div>
            )}
          </div>

          {/* Input */}
          <div className={`flex items-center gap-[8px] px-[12px] py-[10px] bg-white border-t ${BORDER} shrink-0`}>
            <input
              type="text"
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void enviar();
                }
              }}
              placeholder="Escribe tu pregunta…"
              aria-label="Pregunta para el asistente"
              disabled={cargando}
              className="flex-1 min-w-0 h-[38px] px-[12px] rounded-[8px] border border-[#D1D5DB] bg-white text-[13.5px] text-black placeholder:text-[#7d8c86] outline-none focus:border-[#22c55e] transition-colors disabled:bg-[#f3f4f6]"
            />
            <button
              type="button"
              onClick={() => void enviar()}
              disabled={cargando || !texto.trim()}
              aria-label="Enviar pregunta"
              className={`w-[38px] h-[38px] rounded-[8px] ${ACCENT} text-white flex items-center justify-center shrink-0 transition-opacity disabled:opacity-40 hover:brightness-105`}
            >
              <Send className="w-[17px] h-[17px]" strokeWidth={2} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
