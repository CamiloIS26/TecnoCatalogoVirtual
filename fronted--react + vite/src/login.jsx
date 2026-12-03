import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './login.css'

function Login() {
  const navigate = useNavigate()
  const [modo, setModo] = useState('login')
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [cargando, setCargando] = useState(false)

  const esRegistro = modo === 'registro'

  const cambiarModo = () => {
    setModo(esRegistro ? 'login' : 'registro')
    setMensaje('')
    setPassword('')
    setConfirmar('')
  }

  const enviar = async (e) => {
    e.preventDefault()
    setMensaje('')

    if (esRegistro && password !== confirmar) {
      setMensaje('Las contraseñas no coinciden')
      return
    }

    setCargando(true)
    try {
      const res = await fetch(
        `http://localhost:5014/api/${esRegistro ? 'registro' : 'login'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ usuario, password })
        }
      )
      const data = await res.json()

      if (!res.ok) {
        setMensaje(data.error || 'Ocurrió un error')
      } else {
        localStorage.setItem('usuario', data.usuario)
        navigate('/catalogo')
      }
    } catch {
      setMensaje('No se pudo conectar con la API de autenticación (puerto 5014)')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="login-fondo">
      <form className="login-card" onSubmit={enviar}>
        <h1>TecnoCatálogo Virtual</h1>
        <h2>{esRegistro ? 'Crear cuenta' : 'Iniciar sesión'}</h2>

        <input
          type="text"
          placeholder="Usuario"
          value={usuario}
          onChange={e => setUsuario(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
        />
        {esRegistro && (
          <input
            type="password"
            placeholder="Confirmar contraseña"
            value={confirmar}
            onChange={e => setConfirmar(e.target.value)}
            required
          />
        )}

        {mensaje && <p className="error">{mensaje}</p>}

        <button type="submit" className="btn-principal" disabled={cargando}>
          {cargando ? 'Un momento...' : esRegistro ? 'Registrarme' : 'Entrar'}
        </button>

        <p className="cambiar-modo">
          {esRegistro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?'}{' '}
          <span onClick={cambiarModo}>
            {esRegistro ? 'Inicia sesión' : 'Regístrate'}
          </span>
        </p>
      </form>
    </div>
  )
}

export default Login