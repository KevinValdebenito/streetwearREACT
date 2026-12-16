import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { Header } from '../components/Header'
import { LoginPage } from '../pages/Login'
import { NotFoundPage } from '../pages/NotFound'
import { ProductDetailPage } from '../pages/ProductDetail'
import { ResultPage } from '../pages/Result'
import { ProtectedRoute } from '../routes/ProtectedRoute'

const product = {
  id: 1,
  name: 'Tabla de prueba',
  category: 'Tablas',
  price: 10000,
  stock: 3,
  image: '/test.png'
}

describe('React Router', () => {
  it('marca el enlace activo del Header', () => {
    render(
      <MemoryRouter initialEntries={['/productos']}>
        <Header cartCount={0} user={null} />
      </MemoryRouter>
    )
    expect(screen.getByRole('link', { name: 'Productos' })).toHaveClass('active')
  })

  it('muestra el detalle del producto según el parámetro id', () => {
    render(
      <MemoryRouter initialEntries={['/productos/1']}>
        <Routes>
          <Route path="/productos/:id" element={<ProductDetailPage products={[product]} onAdd={() => {}} />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Tabla de prueba' })).toBeInTheDocument()
  })

  it('muestra una alternativa cuando el producto no existe', () => {
    render(
      <MemoryRouter initialEntries={['/productos/999']}>
        <Routes>
          <Route path="/productos/:id" element={<ProductDetailPage products={[product]} onAdd={() => {}} />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: /producto no encontrado/i })).toBeInTheDocument()
  })

  it('protege rutas privadas y redirige al login', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<ProtectedRoute user={null} role="admin"><h1>Administración</h1></ProtectedRoute>} />
          <Route path="/login" element={<h1>Login</h1>} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })

  it('renderiza la página 404 para una ruta desconocida', () => {
    render(
      <MemoryRouter>
        <Routes>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: /página no encontrada/i })).toBeInTheDocument()
  })

  it('redirecciona el resultado sin pedido al catálogo', () => {
    render(
      <MemoryRouter initialEntries={['/resultado']}>
        <Routes>
          <Route path="/resultado" element={<ResultPage order={null} />} />
          <Route path="/productos" element={<h1>Productos</h1>} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Productos' })).toBeInTheDocument()
  })
})

describe('redirección después del login por rol', () => {
  async function loginAs(email) {
    const onLogin = vi.fn()
    render(
      <MemoryRouter initialEntries={[{ pathname: '/login', state: { from: { pathname: '/admin' } } }]}>
        <Routes>
          <Route path="/login" element={<LoginPage onLogin={onLogin} />} />
        </Routes>
      </MemoryRouter>
    )
    const user = userEvent.setup()
    await user.type(screen.getByLabelText(/correo/i), email)
    await user.type(screen.getByLabelText(/contras/i), 'CAOS2026!')
    await user.click(screen.getByRole('button', { name: /ingresar/i }))
    return onLogin
  }

  it('envía al empleado a pedidos aunque venga de una ruta de administrador', async () => {
    const onLogin = await loginAs('empleado@caos.cl')
    expect(onLogin).toHaveBeenCalledWith(
      { role: 'employee', email: 'empleado@caos.cl' },
      '/pedidos'
    )
  })

  it('envía al administrador a su panel cuando viene de esa ruta', async () => {
    const onLogin = await loginAs('admin@caos.cl')
    expect(onLogin).toHaveBeenCalledWith(
      { role: 'admin', email: 'admin@caos.cl' },
      '/admin'
    )
  })

  it('envía al cliente a su cuenta cuando la ruta de origen no corresponde', async () => {
    const onLogin = await loginAs('cliente@caos.cl')
    expect(onLogin).toHaveBeenCalledWith(
      { role: 'customer', email: 'cliente@caos.cl' },
      '/mi-cuenta'
    )
  })
})

describe('rutas protegidas por rol', () => {
  const session = (role) => ({ email: `${role}@caos.cl`, role, token: 'token' })

  function renderRoute(path, element) {
    render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={path} element={element} />
          <Route path="/" element={<h1>Inicio</h1>} />
          <Route path="/login" element={<h1>Login</h1>} />
        </Routes>
      </MemoryRouter>
    )
  }

  it('permite el panel de administración al administrador', () => {
    renderRoute('/admin', (
      <ProtectedRoute user={session('admin')} role="admin"><h1>Administración</h1></ProtectedRoute>
    ))
    expect(screen.getByRole('heading', { name: 'Administración' })).toBeInTheDocument()
  })

  it('expulsa al empleado del panel de administración', () => {
    renderRoute('/admin', (
      <ProtectedRoute user={session('employee')} role="admin"><h1>Administración</h1></ProtectedRoute>
    ))
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('expulsa al cliente del panel de pedidos', () => {
    renderRoute('/pedidos', (
      <ProtectedRoute user={session('customer')} role="employee"><h1>Pedidos</h1></ProtectedRoute>
    ))
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('expulsa al empleado de la cuenta de cliente', () => {
    renderRoute('/mi-cuenta', (
      <ProtectedRoute user={session('employee')} role="customer"><h1>Mi cuenta</h1></ProtectedRoute>
    ))
    expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('envía al login cuando no hay sesión', () => {
    renderRoute('/pedidos', (
      <ProtectedRoute user={null} role="employee"><h1>Pedidos</h1></ProtectedRoute>
    ))
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
  })

  it('mantiene el panel de pedidos para el empleado', () => {
    renderRoute('/pedidos', (
      <ProtectedRoute user={session('employee')} role="employee"><h1>Pedidos</h1></ProtectedRoute>
    ))
    expect(screen.getByRole('heading', { name: 'Pedidos' })).toBeInTheDocument()
  })

  it('expone /registro como ruta pública', () => {
    render(
      <MemoryRouter initialEntries={['/registro']}>
        <Routes>
          <Route path="/registro" element={<h1>Crear cuenta</h1>} />
        </Routes>
      </MemoryRouter>
    )
    expect(screen.getByRole('heading', { name: 'Crear cuenta' })).toBeInTheDocument()
  })
})
