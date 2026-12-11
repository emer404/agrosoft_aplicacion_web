/**
 * Estilos compartidos de los formularios del módulo de acceso.
 *
 * Antes cada pantalla (Login, Recuperar contraseña, Crear cuenta y
 * Actualizar contraseña) copiaba sus propias constantes con tamaños distintos
 * (text-base vs text-sm, pl-12 py-4 vs pl-10 py-3), lo que hacía que unas se
 * vieran más grandes que otras dentro del mismo flujo. Estas son las únicas
 * definiciones: si el diseño cambia, se cambia aquí.
 */

export const labelClass = 'block mb-2 text-sm font-semibold text-[#686a6e]'

export const inputClass =
  'w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-50/60 text-base text-gray-800 placeholder:text-sm placeholder:text-gray-400 transition focus:bg-white focus:outline-none focus:border-[#144B29] focus:ring-2 focus:ring-[#144B29]/15'

/** Entrada con un botón a la derecha (mostrar/ocultar contraseña). */
export const inputActionClass = `${inputClass} pr-12`

export const iconClass =
  'absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none'

export const primaryButtonClass =
  'bg-[#144B29] text-white font-semibold px-4 rounded-lg hover:bg-green-800 py-3 w-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed'
