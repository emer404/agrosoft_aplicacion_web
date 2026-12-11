import { Search, Menu, X } from 'lucide-react';

/* ── Paleta del topbar (la misma del sidebar) ──────────────── */
const BG = 'bg-[#ffff]';
const SURFACE = 'bg-[#ffff]';        // superficie de los controles
const BORDER = 'border-[#D1D5DB]';
// Fondo del avatar: blanco sobre #22c55e daba 2,28:1 (ilegible a 12 px).
// Con #00692e el contraste sube a 6,86:1.
const AVATAR_BG = 'bg-[#00692e]';
const TEXT = 'text-[#d6dad8]';
const MUTED = 'text-[#7d8c86]';

export interface UsuarioTopbar {
  nombre: string;
  rol: string;
}

interface TopbarProps {
  /**
   * Usuario que se muestra a la derecha. Lo alimenta AppShell desde la sesión
   * real; si no hay sesión no se pinta el bloque (nunca un usuario de prueba).
   */
  usuario?: UsuarioTopbar | null;
  /** Placeholder del buscador */
  placeholder?: string;
  /** Texto actual del buscador (lo controla la pantalla que filtra) */
  busqueda?: string;
  /**
   * Se dispara al escribir en el buscador. Si no se pasa, el input no se
   * muestra: así ninguna pantalla sin búsqueda real ofrece un buscador falso.
   */
  onBuscar?: (valor: string) => void;
  /** Abre el menú lateral (solo visible en móvil / tablet) */
  onAbrirMenu?: () => void;
  /** ¿Está abierto el menú lateral? */
  menuAbierto?: boolean;
}

/** Iniciales para el avatar: "Emer Alcívar" → "EA". Sin nombre, "?". */
const iniciales = (nombre: string) =>
  nombre
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra[0])
    .join('')
    .toUpperCase() || '?';

export default function Topbar({
  usuario,
  placeholder = 'Buscar insumos, lotes, cultivos...',
  busqueda = '',
  onBuscar,
  onAbrirMenu,
  menuAbierto = false,
}: TopbarProps) {
  return (
    <header
      className={`h-[65px] flex-shrink-0 flex items-center gap-3 sm:gap-6 px-4 lg:px-[28px] ${BG} border-b ${BORDER}`}
    >
      {/* Izquierda: hamburguesa + buscador. El bloque se estira para que las
          acciones queden siempre ancladas a la derecha, aunque no haya buscador. */}
      <div className="flex items-center gap-3 sm:gap-6 flex-1 min-w-0">
        {/* Botón hamburguesa (solo móvil / tablet) */}
        {onAbrirMenu && (
          <button
            type="button"
            onClick={onAbrirMenu}
            aria-label="Abrir menú"
            aria-controls="menu-lateral"
            aria-expanded={menuAbierto}
            className={`lg:hidden w-[36px] h-[36px] shrink-0 rounded-[8px] ${SURFACE} border ${BORDER} ${TEXT} text-[#64748b] hover:text-[#1a1f2e] flex items-center justify-center transition-colors`}
          >
            <Menu className="w-[19px] h-[19px]" strokeWidth={2} />
          </button>
        )}

        {/* Buscador: solo existe si la pantalla activa sabe filtrar */}
        {onBuscar && (
          <div className="relative flex items-center w-full min-w-0 max-w-[420px]">
            <Search
              className={`absolute left-[12px] w-[17px] h-[17px] ${MUTED} pointer-events-none`}
              strokeWidth={1.9}
            />
            <input
              type="search"
              value={busqueda}
              onChange={(e) => onBuscar(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && busqueda) onBuscar('');
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              className={`w-full h-[38px] pl-[38px] ${
                busqueda ? 'pr-[36px]' : 'pr-[14px]'
              } rounded-[8px] ${SURFACE} border ${BORDER} text-[13.5px] text-black placeholder:text-[#7d8c86] outline-none focus:border-[#22c55e] transition-colors`}
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => onBuscar('')}
                aria-label="Limpiar búsqueda"
                title="Limpiar búsqueda"
                className="absolute right-[6px] w-[26px] h-[26px] rounded-[6px] text-[#7d8c86] hover:text-[#1a1f2e] hover:bg-[#f1f5f9] flex items-center justify-center transition-colors"
              >
                <X className="w-[14px] h-[14px]" strokeWidth={2.2} />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Acciones (siempre a la derecha) */}
      <div className="flex items-center gap-2 sm:gap-[16px] shrink-0 ml-auto">

        {/* Usuario: solo se pinta si hay sesión real */}
        {usuario && (
          <button
            type="button"
            // El nombre se oculta en pantallas estrechas, así que el botón
            // conserva un nombre accesible.
            aria-label={`${usuario.nombre} — ${usuario.rol}`}
            title={`${usuario.nombre} — ${usuario.rol}`}
            className={`flex items-center gap-[10px] pl-[3px] pr-[8px] py-[3px] rounded-[8px] hover:scale-105 transition-transform duration-200`}
          >
            <span className={`w-[34px] h-[34px] rounded-[8px] ${AVATAR_BG} text-white text-[12px] font-bold flex items-center justify-center shrink-0`}>
              {iniciales(usuario.nombre)}
            </span>
            <span className="text-left hidden md:block min-w-0">
              <span className="block text-[13.5px] text-[#374151] font-semibold leading-none truncate max-w-[160px]">
                {usuario.nombre}
              </span>
              <span className={`block text-[11px] ${MUTED} leading-none mt-[4px]`}>{usuario.rol}</span>
            </span>
          </button>
        )}

      </div>
    </header>
  );
}
