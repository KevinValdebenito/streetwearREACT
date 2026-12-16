export function AdminForm({ form, editingId, error, fieldErrors = {}, busy, onChange, onSubmit, onCancel }) {
  const control = (name) => `form-control${fieldErrors[name] ? ' is-invalid' : ''}`

  return (
    <form className="admin-form" onSubmit={onSubmit} noValidate>
      <h2>{editingId !== null ? 'Editar producto' : 'Nuevo producto'}</h2>
      {error && <p className="error-message alert alert-dark" role="alert">{error}</p>}

      <div className="form-field">
        <label className="form-label" htmlFor="admin-name">Nombre</label>
        <input
          id="admin-name"
          className={control('name')}
          placeholder="Ej: Polera CAOS"
          required
          autoComplete="off"
          maxLength="80"
          value={form.name}
          onChange={(e) => onChange({ ...form, name: e.target.value })}
        />
        {fieldErrors.name && <p className="invalid-feedback d-block">{fieldErrors.name}</p>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="admin-category">Categoría</label>
        <select id="admin-category" className="form-select" value={form.category} onChange={(e) => onChange({ ...form, category: e.target.value })}>
          <option>Ropa</option>
          <option>Tablas</option>
          <option>Accesorios</option>
          <option>Calzado</option>
        </select>
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="admin-price">Precio</label>
        <input
          id="admin-price"
          className={control('price')}
          type="number"
          min="1"
          placeholder="Precio"
          required
          value={form.price}
          onChange={(e) => onChange({ ...form, price: e.target.value })}
        />
        {fieldErrors.price && <p className="invalid-feedback d-block">{fieldErrors.price}</p>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="admin-stock">Stock</label>
        <input
          id="admin-stock"
          className={control('stock')}
          type="number"
          min="0"
          placeholder="Stock"
          required
          value={form.stock}
          onChange={(e) => onChange({ ...form, stock: e.target.value })}
        />
        {fieldErrors.stock && <p className="invalid-feedback d-block">{fieldErrors.stock}</p>}
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="admin-image">Imagen (ruta)</label>
        <input
          id="admin-image"
          className={control('image')}
          placeholder="/img/productos/imagen.webp"
          required
          autoComplete="off"
          value={form.image}
          onChange={(e) => onChange({ ...form, image: e.target.value })}
        />
        {fieldErrors.image && <p className="invalid-feedback d-block">{fieldErrors.image}</p>}
      </div>

      <div className="form-check">
        <input
          id="admin-featured"
          className="form-check-input"
          type="checkbox"
          checked={form.featured}
          onChange={(e) => onChange({ ...form, featured: e.target.checked })}
        />
        <label className="form-check-label" htmlFor="admin-featured">Mostrar en ofertas y destacados</label>
      </div>

      <button className="btn btn-danger" type="submit" disabled={busy}>{editingId !== null ? 'Guardar cambios' : 'Crear producto'}</button>
      {editingId !== null && <button className="btn btn-outline-dark" type="button" disabled={busy} onClick={onCancel}>Cancelar edición</button>}
    </form>
  )
}
