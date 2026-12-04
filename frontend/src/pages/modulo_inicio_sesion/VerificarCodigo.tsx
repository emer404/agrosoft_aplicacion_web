import { useRef, useState } from 'react'
import { isAxiosError } from 'axios'
import Disenoacceso from '../../components/Disenoacceso'
import { verificarCodigo } from '../../api/login/emailCodeQueries'

const casillaClass =
  'h-16 w-11 sm:w-12 rounded-lg border text-center text-2xl font-semibold text-[#5b6169] transition focus:outline-none focus:border-[#144B29] focus:ring-2 focus:ring-[#144B29]/15'

const LONGITUD_CODIGO = 6

/** Clave donde RecuperarContrasena guarda el correo que recibió el código. */
export const CORREO_RECUPERACION_KEY = 'agrosoft_correo_recuperacion'

/** Clave donde se guarda el token temporal que autoriza el cambio de contraseña. */
export const RESET_TOKEN_KEY = 'agrosoft_reset_token'

const VerificarCodigo = () => {
  const [email] = useState(
    () => sessionStorage.getItem(CORREO_RECUPERACION_KEY) ?? '',
  )
  const [digitos, setDigitos] = useState<string[]>(Array(LONGITUD_CODIGO).fill(''))
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const refs = useRef<Array<HTMLInputElement | null>>([])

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

    const codigo = digitos.join('')
    if (codigo.length !== LONGITUD_CODIGO) {
      setError('El código debe tener exactamente 6 dígitos.')
      return
    }

    if (!email) {
      setError('No encontramos el correo a recuperar. Vuelve a solicitarlo.')
      return
    }

    setCargando(true)

    try {
      const respuesta = await verificarCodigo({
        correo: email.trim(),
        tipo: 'RECUPERACION',
        codigo,
      })

      if (!respuesta.resetToken) {
        setError('No se pudo iniciar el cambio de contraseña. Intenta de nuevo.')
        return
      }

      sessionStorage.setItem(RESET_TOKEN_KEY, respuesta.resetToken)
      sessionStorage.removeItem(CORREO_RECUPERACION_KEY)
      window.location.hash = 'actualizar-contrasena'
    } catch (err) {
      if (isAxiosError(err) && err.response) {
        const mensaje = (err.response.data as { message?: string | string[] })?.message
        setError(
          Array.isArray(mensaje)
            ? mensaje.join('. ')
            : mensaje ?? 'Código inválido o expirado',
        )
      } else {
        setError('No se pudo conectar con el servidor. Intenta de nuevo.')
      }
    } finally {
      setCargando(false)
    }
  }

  return (
    <Disenoacceso
      title='Verifica tu código'
      subtitle='Escribe el código de 6 dígitos que enviamos a tu correo electrónico.'
    >
      <form onSubmit={handleVerificar} className='flex flex-col gap-5'>
        <div>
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
        </div>

        {error && (
          <p role='alert' className='text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2'>
            {error}
          </p>
        )}

        <button
          type='submit'
          disabled={cargando}
          className='bg-[#144B29] text-white font-semibold px-4 rounded-lg hover:bg-green-800 py-3 w-full transition-colors disabled:opacity-60 disabled:cursor-not-allowed'
        >
          {cargando ? 'Verificando…' : 'Verificar código'}
        </button>
      </form>

      <div className='text-center'>
        <a
          href='#'
          onClick={(e) => { e.preventDefault(); window.location.hash = 'recuperar-contrasena'; }}
          className='text-sm font-semibold text-green-600 hover:text-green-800'
        >
          Solicitar otro código
        </a>
        <span className='text-gray-300 mx-2'>|</span>
        <a
          href='#'
          onClick={(e) => { e.preventDefault(); window.location.hash = 'login'; }}
          className='text-sm font-semibold text-green-600 hover:text-green-800'
        >
          Volver a iniciar sesión
        </a>
      </div>
    </Disenoacceso>
  )
}

export default VerificarCodigo
