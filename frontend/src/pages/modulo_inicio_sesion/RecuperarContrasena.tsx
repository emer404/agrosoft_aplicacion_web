import { useState } from 'react'
import { Mail } from 'lucide-react'
import Disenoacceso from '../../components/Disenoacceso'
import { solicitarCodigo } from '../../api/login/emailCodeQueries'
import { mensajeError } from '../../utils/mensajeError'
import { CORREO_RECUPERACION_KEY } from './VerificarCodigo'
import {
  iconClass,
  inputClass,
  labelClass,
  primaryButtonClass,
} from '../../components/formStyles'

const RecuperarContrasena = () => {
  const [email, setEmail] = useState('')
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleEnviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setCargando(true)

    try {
      await solicitarCodigo({ correo: email.trim(), tipo: 'RECUPERACION' })
      sessionStorage.setItem(CORREO_RECUPERACION_KEY, email.trim())
      window.location.hash = 'verificar-codigo'
    } catch (err) {
      setError(mensajeError(err, 'No se pudo enviar el código. Intenta de nuevo.'))
    } finally {
      setCargando(false)
    }
  }

  return (
    <Disenoacceso
      title="Recuperar contraseña"
      subtitle="Ingresa el correo electrónico asociado a tu cuenta y te enviaremos un código de verificación."
    >
      <form onSubmit={handleEnviar} className='flex flex-col gap-5'>
        <div>
          <label htmlFor='recovery-email' className={labelClass}>
            correo electronico
          </label>
          <div className='relative'>
            <Mail aria-hidden='true' className={iconClass} />
            <input
              type='email'
              placeholder='tu@email.com'
              id='recovery-email'
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              required
              autoComplete='email'
            />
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
          className={primaryButtonClass}
        >
          {cargando ? 'Enviando…' : 'Enviar instrucciones'}
        </button>
      </form>

      <div className="text-center" >
        <a href='#' onClick={(e) => { e.preventDefault(); window.location.hash = 'login'; }} className='text-base font-semibold text-green-600 hover:text-green-800'>
          Volver a iniciar sesión
        </a>
      </div>
    </Disenoacceso>
  )
}

export default RecuperarContrasena
