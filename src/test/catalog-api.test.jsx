import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, beforeEach, expect, test, vi } from 'vitest'
import App from '../App'
import { api } from '../data/catalogApi'

const { get, post, patch, request, responseUse } = vi.hoisted(() => {
  vi.stubEnv('VITE_CATALOG_API_URL', '/caos-api')
  return {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    request: vi.fn(),
    responseUse: vi.fn()
  }
})

vi.mock('axios', () => ({
  default: {
    create: () => ({
      get,
      post,
      patch,
      request,
      interceptors: { response: { use: responseUse } }
    })
  }
}))

beforeEach(() => {
  get.mockReset()
  post.mockReset()
  patch.mockReset()
  request.mockReset()
  localStorage.clear()
  window.history.replaceState({}, '', '/productos')
})

afterAll(() => vi.unstubAllEnvs())

test('muestra el estado de catálogo vacío cuando la API responde con una lista vacía', async () => {
  get.mockResolvedValue({ data: [] })
  render(<App />)

  expect(await screen.findByText('El catálogo aún no tiene productos.')).toBeVisible()
  expect(get).toHaveBeenCalledWith('/api/v1/products', expect.objectContaining({
    signal: expect.any(AbortSignal)
  }))
  expect(screen.queryByRole('alert')).toBeNull()
})

test('muestra el error de conexión y vuelve a consultar al reintentar', async () => {
  get.mockRejectedValueOnce(new Error('Error de conexión'))
  get.mockResolvedValueOnce({ data: [] })
  render(<App />)

  expect(await screen.findByRole('alert')).toHaveTextContent('No pudimos conectar con el catálogo.')
  await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

  expect(await screen.findByText('El catálogo aún no tiene productos.')).toBeVisible()
  expect(get).toHaveBeenCalledTimes(2)
})

test('registra el checkout en la API con el token y limpia el carrito tras confirmar', async () => {
  const product = { id: 21, name: 'Polera CAOS', category: 'Ropa', price: 25000, stock: 4, image: '/polera.webp' }
  const savedOrder = {
    id: 81,
    name: 'Ana',
    email: 'ana@test.cl',
    address: 'Calle 1',
    delivery: 'normal',
    total: 25000,
    status: 'Pendiente',
    createdAt: '2026-12-14T00:00:00Z',
    items: [{ productId: 21, name: product.name, price: 25000, quantity: 1 }]
  }
  localStorage.setItem('CAOS-api-token', JSON.stringify('customer-token'))
  localStorage.setItem('CAOS-api-cart', JSON.stringify([{ ...product, quantity: 1 }]))
  window.history.replaceState({}, '', '/checkout')
  get.mockImplementation((path) => {
    if (path === '/api/v1/products') return Promise.resolve({ data: [product] })
    if (path === '/api/v1/users/me') return Promise.resolve({ data: { email: 'ana@test.cl', role: 'customer' } })
    if (path === '/api/v1/orders') return Promise.resolve({ data: [] })
    throw new Error(`Unexpected GET ${path}`)
  })
  post.mockResolvedValue({ data: savedOrder })

  render(<App />)
  await userEvent.type(await screen.findByLabelText(/nombre completo/i), 'Ana')
  const email = screen.getByLabelText(/correo/i)
  await userEvent.clear(email)
  await userEvent.type(email, 'ana@test.cl')
  await userEvent.type(screen.getByLabelText(/dirección/i), 'Calle 1')
  await userEvent.click(screen.getByRole('button', { name: /pagar/i }))

  expect(await screen.findByText(/compra exitosa/i)).toBeVisible()
  expect(post).toHaveBeenCalledWith('/api/v1/orders', {
    name: 'Ana',
    address: 'Calle 1',
    delivery: 'normal',
    items: [{ productId: 21, quantity: 1 }]
  }, { headers: { Authorization: 'Bearer customer-token' } })
  expect(JSON.parse(localStorage.getItem('CAOS-api-cart'))).toEqual([])
  await userEvent.click(screen.getByRole('link', { name: 'Mi cuenta' }))
  expect(await screen.findByText('Pedido #81')).toBeVisible()
})

test('carga pedidos del cliente desde la API autenticada', async () => {
  const customerOrder = {
    id: 81,
    email: 'ana@test.cl',
    name: 'Ana',
    address: 'Calle 1',
    delivery: 'normal',
    total: 25000,
    status: 'Pendiente',
    createdAt: '2026-12-14T00:00:00Z',
    items: [{ productId: 21, name: 'Polera CAOS', price: 25000, quantity: 1 }]
  }
  localStorage.setItem('CAOS-api-token', JSON.stringify('customer-token'))
  window.history.replaceState({}, '', '/mi-cuenta')
  get.mockImplementation((path) => {
    if (path === '/api/v1/products') return Promise.resolve({ data: [] })
    if (path === '/api/v1/users/me') return Promise.resolve({ data: { email: 'ana@test.cl', role: 'customer' } })
    if (path === '/api/v1/orders') return Promise.resolve({ data: [customerOrder] })
    throw new Error(`Unexpected GET ${path}`)
  })

  render(<App />)

  expect(await screen.findByText('Pedido #81')).toBeVisible()
  expect(get).toHaveBeenCalledWith('/api/v1/orders', expect.objectContaining({
    headers: { Authorization: 'Bearer customer-token' },
    signal: expect.any(AbortSignal)
  }))
})

test('actualiza el estado desde el panel de empleado mediante PATCH autenticado', async () => {
  const employeeOrder = {
    id: 81,
    email: 'ana@test.cl',
    name: 'Ana',
    address: 'Calle 1',
    delivery: 'normal',
    total: 25000,
    status: 'Pendiente',
    createdAt: '2026-12-14T00:00:00Z',
    items: [{ productId: 21, name: 'Polera CAOS', price: 25000, quantity: 1 }]
  }
  localStorage.setItem('CAOS-api-token', JSON.stringify('employee-token'))
  window.history.replaceState({}, '', '/pedidos')
  get.mockImplementation((path) => {
    if (path === '/api/v1/products') return Promise.resolve({ data: [] })
    if (path === '/api/v1/users/me') return Promise.resolve({ data: { email: 'empleado@test.cl', role: 'employee' } })
    if (path === '/api/v1/orders') return Promise.resolve({ data: [employeeOrder] })
    throw new Error(`Unexpected GET ${path}`)
  })
  patch.mockResolvedValue({ data: { ...employeeOrder, status: 'Preparando' } })

  render(<App />)
  await userEvent.selectOptions(await screen.findByLabelText('Estado del pedido 81'), 'Preparando')

  await waitFor(() => expect(patch).toHaveBeenCalledWith(
    '/api/v1/orders/81/status',
    { status: 'Preparando' },
    { headers: { Authorization: 'Bearer employee-token' } }
  ))
})

test('renueva los tokens y reintenta una petición cuando el acceso expira', async () => {
  localStorage.setItem('CAOS-api-token', JSON.stringify('old-access'))
  localStorage.setItem('CAOS-api-refresh-token', JSON.stringify('valid-refresh'))
  post.mockResolvedValue({ data: { token: 'new-access', refreshToken: 'new-refresh' } })
  request.mockResolvedValue({ data: 'retried' })
  const onRejected = responseUse.mock.calls[0][1]

  const result = await onRejected({
    response: { status: 401 },
    config: {
      url: '/api/v1/orders',
      headers: { Authorization: 'Bearer old-access' }
    }
  })

  expect(result).toEqual({ data: 'retried' })
  expect(post).toHaveBeenCalledWith('/api/v1/auth/refresh', { refreshToken: 'valid-refresh' })
  expect(request).toHaveBeenCalledWith(expect.objectContaining({
    url: '/api/v1/orders',
    headers: { Authorization: 'Bearer new-access' }
  }))
  expect(JSON.parse(localStorage.getItem('CAOS-api-token'))).toBe('new-access')
  expect(JSON.parse(localStorage.getItem('CAOS-api-refresh-token'))).toBe('new-refresh')
})
