import { useRef, useState } from 'react'
import { UrbanCarousel } from '../components/UrbanCarousel'
import { apiCatalogEnabled } from '../data/catalogApi'
import { sendContactMessage } from '../data/storeApi'

const emptyMessage = { name: '', email: '', message: '' }

export function ContactPage() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState(emptyMessage)
  const [fieldErrors, setFieldErrors] = useState({})
  const confirmation = useRef(null)

  const send = async (event) => {
    event.preventDefault()

    const name = message.name.trim()
    const email = message.email.trim()
    const body = message.message.trim()

    const errors = {}
    if (!name) errors.name = 'Escribe tu nombre.'
    if (!email) errors.email = 'El correo es obligatorio.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Escribe un correo válido.'
    if (!body) errors.message = 'Escribe tu mensaje.'

    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setError('Completa los campos marcados.')
      return
    }

    setBusy(true)
    setError('')
    try {
      await sendContactMessage({ name, email, message: body })
      setMessage(emptyMessage)
      confirmation.current?.showModal()
    } catch {
      setError('No pudimos enviar el mensaje. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  const control = (name) => `form-control${fieldErrors[name] ? ' is-invalid' : ''}`

  return (
    <section className="page-section contact-layout">
      <div>
        <h1>Contacto</h1>
        {!apiCatalogEnabled && <p>El envío está deshabilitado porque la tienda se inició sin conexión a la API.</p>}
        <form className="checkout-form contact-form" onSubmit={send} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="contact-name">Nombre</label>
            <input
              id="contact-name"
              name="name"
              className={control('name')}
              autoComplete="name"
              required
              maxLength="80"
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
              value={message.name}
              onChange={(event) => setMessage({ ...message, name: event.target.value })}
            />
            {fieldErrors.name && <p id="contact-name-error" className="invalid-feedback d-block">{fieldErrors.name}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="contact-email">Correo</label>
            <input
              id="contact-email"
              name="email"
              className={control('email')}
              type="email"
              autoComplete="email"
              required
              maxLength="254"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
              value={message.email}
              onChange={(event) => setMessage({ ...message, email: event.target.value })}
            />
            {fieldErrors.email && <p id="contact-email-error" className="invalid-feedback d-block">{fieldErrors.email}</p>}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="contact-message">Mensaje</label>
            <textarea
              id="contact-message"
              name="message"
              className={control('message')}
              required
              maxLength="2000"
              rows="5"
              aria-invalid={Boolean(fieldErrors.message)}
              aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
              value={message.message}
              onChange={(event) => setMessage({ ...message, message: event.target.value })}
            />
            {fieldErrors.message && <p id="contact-message-error" className="invalid-feedback d-block">{fieldErrors.message}</p>}
          </div>

          <button className="btn btn-danger" type="submit" disabled={busy || !apiCatalogEnabled}>
            {busy ? 'Enviando…' : 'Enviar mensaje'}
          </button>
          {error && <p className="error-message alert alert-dark" role="alert">{error}</p>}
        </form>
      </div>
      <UrbanCarousel />
      <dialog ref={confirmation} className="contact-confirmation" aria-labelledby="contact-confirmation-title">
        <h2 id="contact-confirmation-title">Mensaje<br />enviado</h2>
        <form method="dialog">
          <button className="button-link" type="submit">Volver al formulario</button>
        </form>
      </dialog>
    </section>
  )
}
