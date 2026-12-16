import { useState } from 'react'
import { NavLink } from 'react-router-dom'

export function Header({ cartCount, user }) {
  const [menuOpen, setMenuOpen] = useState(false)

  const accountPath = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'employee'
        ? '/pedidos'
        : '/mi-cuenta'
    : '/login'

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="site-header navbar navbar-expand-lg" data-bs-theme="dark">
      <div className="container-fluid">
        <NavLink className="brand navbar-brand" to="/" aria-label="Ir al inicio">
          <video
            className="brand-logo"
            src="/img/branding/logo-CAOS-transparente.webm"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden="true"
          />
          <span className="brand-copy">
            <strong>يسير ببطء ولكن بثبات.</strong>
            <small>Explora nuestro universo de skate y streetwear</small>
          </span>
        </NavLink>

        <button
          className="navbar-toggler"
          type="button"
          aria-controls="menu-principal"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`} id="menu-principal">
          <nav className="navbar-nav ms-auto" aria-label="Navegación principal">
            <NavLink className="nav-link" to="/" onClick={closeMenu}>Inicio</NavLink>
            <NavLink className="nav-link" to="/productos" onClick={closeMenu}>Productos</NavLink>
            <NavLink className="nav-link" to="/categorias" onClick={closeMenu}>Categorías</NavLink>
            <NavLink className="nav-link" to="/ofertas" onClick={closeMenu}>Ofertas</NavLink>
            <NavLink className="nav-link" to="/contacto" onClick={closeMenu}>Contacto</NavLink>
            <NavLink className="nav-link" to={accountPath} onClick={closeMenu}>
              {user ? (user.role === 'admin' ? 'Administración' : user.role === 'employee' ? 'Pedidos' : 'Mi cuenta') : 'Ingresar'}
            </NavLink>
          </nav>
          <NavLink className="cart-button ms-lg-4" to="/carrito" aria-label="Abrir carrito" onClick={closeMenu}>
            <i className="bi bi-cart3" aria-hidden="true" /> Carrito <span>{cartCount}</span>
          </NavLink>
        </div>
      </div>
    </header>
  )
}
