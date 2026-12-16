import { useState } from 'react'
import { Link } from 'react-router-dom'
import { apiCatalogEnabled } from '../data/catalogApi'
import { login, register } from '../data/storeApi'

const emptyForm = { name: '', email: '', password: '', confirm: '' }

export function Register({ onRegister, onBack }) {
  const [form, setForm] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const validate = () => {
    const errors = {}
    const name = form.name.trim()
    const email = form.email.trim()

    if (!name) errors.name = 'Escribe tu nombre.'
    else if (name.length > 80) errors.name = 'El nombre admite hasta 80 caracteres.'

    if (!email) errors.email = 'El correo es obligatorio.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Escribe un correo válido.'

    if (!form.password) errors.password = 'La contraseña es obligatoria.'
    else if (form.password.length < 8) errors.password = 'La contraseña debe tener al menos 8 caracteres.'

    if (!form.confirm) errors.confirm = 'Repite la contraseña.'
    else if (form.confirm !== form.password) errors.confirm = 'Las contraseñas no coinciden.'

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

    if (!apiCatalogEnabled) {
      setError('El registro necesita conexión con la API de la tienda.')
      return
    }

    setError('')
    setBusy(true)

    const email = form.email.trim()
    const password = form.password

    try {
      await register({ name: form.name.trim(), email, password })
      onRegister(await login({ email, password }))
    } catch (failure) {
      const status = failure.response?.status
      const detail = failure.response?.data?.detail
      const apiErrors = failure.response?.data?.errors

      if (status === 409) {
        setFieldErrors({ email: detail || 'El correo ya está registrado.' })
        setError('No pudimos crear la cuenta.')
      } else if (apiErrors && typeof apiErrors === 'object') {
        setFieldErrors(apiErrors)
        setError(detail || 'Revisa los campos marcados.')
      } else {
        setError(detail || 'No pudimos crear la cuenta. Inténtalo de nuevo.')
      }
    } finally {
      setBusy(false)
    }
  }

  const control = (name) => `form-control${fieldErrors[name] ? ' is-invalid' : ''}`

  return (
    <section className="login-page">
      <div className="login-card">
        <span>07 / NUEVA CUENTA</span>
        <h1>Crea tu<br /><em>cuenta.</em></h1>

        <p>Regístrate para comprar, revisar tus pedidos y guardar tu historial en CAOS.</p>

        {error && <p className="error-message alert alert-dark" role="alert">{error}</p>}

        <form className="login-form" onSubmit={submit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="register-name">Nombre completo</label>
            <input
              id="register-name"
              className={control('name')}
              required
              autoComplete="name"
              maxLength="80"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'register-name-error' : undefined}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
            {fieldErrors.name && <p id="register-name-error" className="invalid-feedback d-block">{fieldErrors.name}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-email">Correo electrónico</label>
            <input
              id="register-email"
              className={control('email')}
              type="email"
              required
              autoComplete="email"
              maxLength="254"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'register-email-error' : undefined}
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
            {fieldErrors.email && <p id="register-email-error" className="invalid-feedback d-block">{fieldErrors.email}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-password">Contraseña</label>
            <input
              id="register-password"
              className={control('password')}
              type="password"
              required
              autoComplete="new-password"
              minLength="8"
              maxLength="72"
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? 'register-password-error' : undefined}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
            />
            {fieldErrors.password
              ? <p id="register-password-error" className="invalid-feedback d-block">{fieldErrors.password}</p>
              : <p className="form-text">Mínimo 8 caracteres.</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="register-confirm">Repite la contraseña</label>
            <input
              id="register-confirm"
              className={control('confirm')}
              type="password"
              required
              autoComplete="new-password"
              aria-invalid={Boolean(fieldErrors.confirm)}
              aria-describedby={fieldErrors.confirm ? 'register-confirm-error' : undefined}
              value={form.confirm}
              onChange={(event) => setForm({ ...form, confirm: event.target.value })}
            />
            {fieldErrors.confirm && <p id="register-confirm-error" className="invalid-feedback d-block">{fieldErrors.confirm}</p>}
          </div>

          <button className="btn btn-danger w-100" type="submit" disabled={busy || !apiCatalogEnabled}>
            {busy ? 'Creando cuenta…' : 'Crear cuenta'}
          </button>
        </form>

        <p className="login-register">
          ¿Ya tienes cuenta? <Link to="/login">Ingresar</Link>
        </p>

        <button className="back-link" onClick={onBack}>
          ← Volver
        </button>
      </div>
    </section>
  )
}
