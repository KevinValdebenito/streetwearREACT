import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiCatalogEnabled } from '../data/catalogApi'
import { login } from '../data/storeApi'

const DEMO_PASSWORD = 'CAOS2026!'

function getRole(email) {
  if (email === 'admin@caos.cl') return 'admin'
  if (email === 'empleado@caos.cl') return 'employee'
  if (email === 'cliente@caos.cl') return 'customer'
  return null
}

const roleNames = {
  admin: 'Administrador',
  employee: 'Empleado',
  customer: 'Cliente'
}

export function Login({ onLogin, onBack }) {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const role = getRole(credentials.email.trim().toLowerCase())

  const validate = () => {
    const errors = {}
    const email = credentials.email.trim()

    if (!email) {
      errors.email = 'El correo es obligatorio.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Escribe un correo válido.'
    }

    if (!credentials.password) {
      errors.password = 'La contraseña es obligatoria.'
    }

    return errors
  }

  const submit = async (event) => {
    event.preventDefault()
    if (busy) return

    const errors = validate()
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setError('Revisa los campos marcados.')
      return
    }

    if (apiCatalogEnabled) {
      setError('')
      setBusy(true)
      try {
        onLogin(await login(credentials))
      } catch (failure) {
        setError(failure.response?.status === 401
          ? 'El correo o la contraseña no son correctos.'
          : 'No pudimos iniciar sesión. Inténtalo de nuevo.')
      } finally {
        setBusy(false)
      }
      return
    }

    if (!role || credentials.password !== DEMO_PASSWORD) {
      setError('El correo o la contraseña no son correctos.')
      return
    }

    setError('')
    onLogin({ role, email: credentials.email.trim().toLowerCase() })
  }

  return (
    <section className="login-page">
      <div className="login-card">
        <span>06 / ACCESO GENERAL</span>
        <h1>Tu cuenta<br /><em>CAOS.</em></h1>

        <p>{apiCatalogEnabled ? 'Ingresa con tu cuenta de CAOS.' : 'El correo identifica si eres administrador, empleado o cliente.'}</p>

        {!apiCatalogEnabled && role && (
          <p className="role-preview">
            Perfil detectado: <strong>{roleNames[role]}</strong>
          </p>
        )}

        {error && <p className="error-message alert alert-dark" role="alert">{error}</p>}

        <form className="login-form" onSubmit={submit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              className={`form-control${fieldErrors.email ? ' is-invalid' : ''}`}
              type="email"
              required
              autoComplete="email"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              value={credentials.email}
              onChange={(event) => setCredentials({ ...credentials, email: event.target.value })}
            />
            {fieldErrors.email && (
              <p id="login-email-error" className="invalid-feedback d-block">{fieldErrors.email}</p>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              className={`form-control${fieldErrors.password ? ' is-invalid' : ''}`}
              type="password"
              required
              autoComplete="current-password"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
              value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
            />
            {fieldErrors.password && (
              <p id="login-password-error" className="invalid-feedback d-block">{fieldErrors.password}</p>
            )}
          </div>

          <button className="btn btn-danger w-100" type="submit" disabled={busy}>
            {busy ? 'Ingresando…' : 'Ingresar'}
          </button>
        </form>

        <p className="login-register">
          ¿No tienes cuenta? <Link to="/registro">Crear una cuenta</Link>
        </p>

        <button className="back-link" onClick={onBack}>
          ← Volver a la tienda
        </button>

        {!apiCatalogEnabled && <small className="demo-credentials">
          Admin: admin@caos.cl · Empleado: empleado@caos.cl · Cliente: cliente@caos.cl
          <br />
          Contraseña demo: CAOS2026!
        </small>}
      </div>
    </section>
  )
}
