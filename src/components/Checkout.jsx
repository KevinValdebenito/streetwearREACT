
import { useState } from 'react'
import { CheckoutForm } from './CheckoutForm'
import { OrderSummary } from './OrderSummary'

export function Checkout({ items, onComplete, onBack, initialEmail = '' }) {
  const [form, setForm] = useState({
    name: '',
    email: initialEmail,
    address: '',
    delivery: 'normal'
  })

  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return

    const name = form.name.trim()
    const email = form.email.trim()
    const address = form.address.trim()

    const errors = {}
    if (!name) errors.name = 'Escribe tu nombre completo.'
    if (!email) errors.email = 'El correo es obligatorio.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Ingresa un correo válido.'
    if (!address) errors.address = 'La dirección de envío es obligatoria.'
    setFieldErrors(errors)

    if (Object.keys(errors).length > 0) {
      setError('Completa todos los datos obligatorios.')
      return
    }

    if (items.length === 0) {
      setError('No tienes productos en el carrito.')
      return
    }

    setError('')
    setSubmitting(true)
    try {
      await onComplete({
        ...form,
        name,
        email,
        address,
        total
      })
    } catch (failure) {
      setError(failure.message || 'No se pudo registrar la compra. Inténtalo de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section narrow-page">
      <button className="back-link" onClick={onBack}>
        ← Volver al carrito
      </button>

      <div className="section-heading">
        <span>04 / CHECKOUT</span>
        <h1>Finalizar compra</h1>
      </div>

      <CheckoutForm form={form} onChange={setForm} onSubmit={submit} error={error} fieldErrors={fieldErrors} submitting={submitting} />
      <OrderSummary total={total} />
    </section>
  )
}
