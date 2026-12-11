import { useEffect, useRef, useState } from 'react'
import Disenoacceso from '../../components/Disenoacceso'
import { solicitarCodigo, verificarCodigo } from '../../api/login/emailCodeQueries'
import { obtenerUsuario } from '../../api/login/sesion'
import { mensajeError } from '../../utils/mensajeError'

/** Clave donde CrearCuenta guarda el correo que debe confirmarse. */
export const CORREO_VERIFICACION_KEY = 'agrosoft_correo_verificacion'

/** Clave donde CrearCuenta deja el aviso si el código no se pudo enviar. */
export const AVISO_CODIGO_KEY = 'agrosoft_aviso_codigo'

const LONGITUD_CODIGO = 6
const SEGUNDOS_REENVIO = 59

const casillaClass =
  'h-16 w-11 sm:w-12 rounded-lg border text-center text-2xl font-semibold text-[#5b6169] transition focus:outline-none focus:border-[#144B29] focus:ring-2 focus:ring-[#144B29]/15'

const ConfirmarCuenta = () => {
  const [email] = useState(() => sessionStorage.getItem(CORREO_VERIFICACION_KEY) ?? '')
  // Si ya hay sesión, el flujo viene del Perfil (cambio de correo) y al
  // terminar debe volver allí, no a crear cuenta ni al login.
  const [autenticado] = useState(() => Boolean(obtenerUsuario()))
  const [digitos, setDigitos] = useState<string[]>(Array(LONGITUD_CODIGO).fill(''))
  const [cargando, setCargando] = useState(false)
  // Aviso que deja CrearCuenta si el envío inicial del código falló.
  const [error, setError] = useState(
    () => sessionStorage.getItem(AVISO_CODIGO_KEY) ?? '',
  )
  const [exito, setExito] = useState('')
  const [segundos, setSegundos] = useState(SEGUNDOS_REENVIO)
  const [reenviando, setReenviando] = useState(false)

  const refs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    sessionStorage.removeItem(AVISO_CODIGO_KEY)
  }, [])

  useEffect(() => {
    if (segundos <= 0) return
    const temporizador = setInterval(() => setSegundos((s) => s - 1), 1000)
    return () => clearInterval(temporizador)
  }, [segundos])

  const enfocar = (indice: number) => {
    if (indice >= 0 && indice < LONGITUD_CODIGO) refs.current[indice]?.focus()
  }

  const escribirDigito = (indice: number, valor: string) => {
    const digito = valor.replace(/\D/g, '').slice(-1)
    setDigitos((previos) => {
      const siguientes = [...previos]
      siguientes[indice] = digito
      return siguientes
    })
    if (digito) enfocar(indice + 1)
  }

  const handleKeyDown = (indice: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digitos[indice]) {
      e.preventDefault()
      setDigitos((previos) => {
        const siguientes = [...previos]
        siguientes[indice - 1] = ''
        return siguientes
      })
      enfocar(indice - 1)
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      enfocar(indice - 1)
    }
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      enfocar(indice + 1)
    }
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pegado = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LONGITUD_CODIGO)
    if (!pegado) return

    e.preventDefault()
    const siguientes = Array(LONGITUD_CODIGO).fill('')
    pegado.split('').forEach((digito, i) => {
      siguientes[i] = digito
    })
    setDigitos(siguientes)
    enfocar(Math.min(pegado.length, LONGITUD_CODIGO - 1))
  }

  const handleVerificar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setExito('')

    const codigo = digitos.join('')
    if (codigo.length !== LONGITUD_CODIGO) {
      setError('El código debe tener exactamente 6 dígitos.')
      return
    }

    if (!email) {
      setError('No encontramos el correo a confirmar. Vuelve a registrarte.')
      return
    }

    setCargando(true)

    try {
      await verificarCodigo({ correo: email, tipo: 'VERIFICACION', codigo })
      sessionStorage.removeItem(CORREO_VERIFICACION_KEY)
      setExito(
        autenticado
          ? 'Correo confirmado correctamente. Redirigiendo a tu perfil…'
          : 'Cuenta confirmada correctamente. Redirigiendo al inicio de sesión…',
      )
      setTimeout(() => {
        window.location.hash = autenticado ? 'perfil' : 'login'
      }, 1500)
    } catch (err) {
      setError(mensajeError(err, 'Código inválido o expirado'))
    } finally {
      setCargando(false)
    }
  }

  const handleReenviar = async () => {
    setError('')
    setExito('')

    if (!email) {
      setError('No encontramos el correo a confirmar. Vuelve a registrarte.')
      return
    }

    setReenviando(true)

    try {
      await solicitarCodigo({ correo: email, tipo: 'VERIFICACION' })
      setDigitos(Array(LONGITUD_CODIGO).fill(''))
      enfocar(0)
      setSegundos(SEGUNDOS_REENVIO)
      setExito('Te enviamos un nuevo código a tu correo electrónico.')
    } catch (err) {
      setError(mensajeError(err, 'Código inválido o expirado'))
    } finally {
      setReenviando(false)
    }
  }

  return (
    <Disenoacceso
      title='Confirmar cuenta'
      subtitle='Hemos enviado un código de verificación a tu correo electrónico. Por favor, ingrésalo a continuación.'
    >
      <form onSubmit={handleVerificar} className='flex flex-col gap-6'>
        <div className='flex justify-center gap-2 sm:gap-3'>
          {digitos.map((digito, indice) => (
            <input
              key={indice}
              ref={(el) => {
                refs.current[indice] = el
              }}
              type='text'
              inputMode='numeric'
              autoComplete={indice === 0 ? 'one-time-code' : 'off'}
              aria-label={`Dígito ${indice + 1} del código`}
              maxLength={1}
              value={digito}
              onChange={(e) => escribirDigito(indice, e.target.value)}
              onKeyDown={(e) => handleKeyDown(indice, e)}
              onPaste={handlePaste}
              className={`${casillaClass} ${
                error ? 'border-red-300' : 'border-[#e3e6ea]'
              }`}
            />
          ))}
        </div>

        {error && (
          <p
            role='alert'
            className='text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2'
          >
            {error}
          </p>
        )}

        {exito && (
          <p
            role='status'
            className='text-sm font-medium text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2'
          >
            {exito}
          </p>
        )}

        <button
          type='submit'
          disabled={cargando || Boolean(exito)}
          className='bg-[#144B29] text-white font-semibold px-4 rounded-lg hover:bg-green-800 py-3 w-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed'
        >
          {cargando ? 'Verificando…' : 'Verificar'}
        </button>
      </form>

      <div className='flex flex-col items-center gap-3 text-center'>
        {segundos > 0 ? (
          <p className='text-sm text-gray-600'>
            Reenviar código en [{Math.floor(segundos / 60)}:
            {String(segundos % 60).padStart(2, '0')}]
          </p>
        ) : (
          <button
            type='button'
            onClick={handleReenviar}
            disabled={reenviando}
            className='text-sm font-semibold text-green-600 hover:text-green-800 disabled:opacity-60 disabled:cursor-not-allowed'
          >
            {reenviando ? 'Reenviando…' : 'Reenviar código'}
          </button>
        )}

        <a
          href='#'
          onClick={(e) => {
            e.preventDefault()
            sessionStorage.removeItem(CORREO_VERIFICACION_KEY)
            window.location.hash = autenticado ? 'perfil' : 'crear-cuenta'
          }}
          className='text-sm font-semibold text-green-600 hover:text-green-800'
        >
          ¿Cambiar correo electrónico?
        </a>
      </div>
    </Disenoacceso>
  )
}

export default ConfirmarCuenta
