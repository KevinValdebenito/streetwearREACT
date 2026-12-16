export function CheckoutForm({ form, onChange, onSubmit, error, fieldErrors = {}, submitting = false }) {
  const control = (name) => `form-control${fieldErrors[name] ? ' is-invalid' : ''}`

  return (
    <>
      {error && <p className="error-message alert alert-dark" role="alert">{error}</p>}
      <form className="checkout-form" onSubmit={onSubmit} noValidate>
        <div className="form-field">
          <label className="form-label" htmlFor="checkout-name">Nombre completo</label>
          <input
            id="checkout-name"
            className={control('name')}
            required
            autoComplete="name"
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'checkout-name-error' : undefined}
            value={form.name}
            onChange={(e) => onChange({ ...form, name: e.target.value })}
          />
          {fieldErrors.name && <p id="checkout-name-error" className="invalid-feedback d-block">{fieldErrors.name}</p>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="checkout-email">Correo electrónico</label>
          <input
            id="checkout-email"
            className={control('email')}
            type="email"
            required
            autoComplete="email"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'checkout-email-error' : undefined}
            value={form.email}
            onChange={(e) => onChange({ ...form, email: e.target.value })}
          />
          {fieldErrors.email && <p id="checkout-email-error" className="invalid-feedback d-block">{fieldErrors.email}</p>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="checkout-address">Dirección de envío</label>
          <textarea
            id="checkout-address"
            className={control('address')}
            required
            autoComplete="street-address"
            rows="3"
            aria-invalid={Boolean(fieldErrors.address)}
            aria-describedby={fieldErrors.address ? 'checkout-address-error' : undefined}
            value={form.address}
            onChange={(e) => onChange({ ...form, address: e.target.value })}
          />
          {fieldErrors.address && <p id="checkout-address-error" className="invalid-feedback d-block">{fieldErrors.address}</p>}
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="checkout-delivery">Tipo de entrega</label>
          <select
            id="checkout-delivery"
            className="form-select"
            value={form.delivery}
            onChange={(e) => onChange({ ...form, delivery: e.target.value })}
          >
            <option value="normal">Envío normal (3-5 días)</option>
            <option value="express">Envío express (24 horas)</option>
          </select>
        </div>

        <button className="btn btn-danger" type="submit" disabled={submitting}>{submitting ? 'Procesando compra…' : 'Pagar y confirmar compra'}</button>
      </form>
    </>
  )
}
