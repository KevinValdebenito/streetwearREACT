import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  changeApiOrderStatus,
  createOrder,
  deleteApiProduct,
  getApiErrorMessage,
  listContactMessages,
  listOrders,
  loadSession,
  login,
  register,
  saveApiProduct,
  sendContactMessage
} from '../data/storeApi'

const { get, post, put, patch, delete: del } = vi.hoisted(() => {
  vi.stubEnv('VITE_CATALOG_API_URL', '/caos-api')
  return { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() }
})

vi.mock('axios', () => ({
  default: {
    create: () => ({
      get,
      post,
      put,
      patch,
      delete: del,
      interceptors: { response: { use: vi.fn() } }
    })
  }
}))

const bearer = (token) => ({ headers: { Authorization: `Bearer ${token}` } })

beforeEach(() => {
  get.mockReset()
  post.mockReset()
  put.mockReset()
  patch.mockReset()
  del.mockReset()
  localStorage.clear()
})

describe('storeApi', () => {
  it('carga la sesión con el token guardado', async () => {
    localStorage.setItem('CAOS-api-token', JSON.stringify('access-1'))
    localStorage.setItem('CAOS-api-refresh-token', JSON.stringify('refresh-1'))
    get.mockResolvedValue({ data: { email: 'ana@test.cl', role: 'customer' } })

    await expect(loadSession('access-1', 'signal')).resolves.toEqual({
      email: 'ana@test.cl',
      role: 'customer',
      token: 'access-1',
      refreshToken: 'refresh-1'
    })
    expect(get).toHaveBeenCalledWith('/api/v1/users/me', { ...bearer('access-1'), signal: 'signal' })
  })

  it('registra una cuenta y luego inicia sesión guardando los tokens', async () => {
    post
      .mockResolvedValueOnce({ data: { id: 7, email: 'nueva@test.cl', role: 'customer' } })
      .mockResolvedValueOnce({ data: { token: 'new-access', refreshToken: 'new-refresh' } })
    get.mockResolvedValue({ data: { email: 'nueva@test.cl', role: 'customer' } })

    await expect(register({ name: 'Nueva', email: 'nueva@test.cl', password: 'secreto123' }))
      .resolves.toEqual({ id: 7, email: 'nueva@test.cl', role: 'customer' })
    expect(post).toHaveBeenNthCalledWith(1, '/api/v1/auth/register', {
      name: 'Nueva',
      email: 'nueva@test.cl',
      password: 'secreto123'
    })

    await expect(login({ email: 'nueva@test.cl', password: 'secreto123' }))
      .resolves.toEqual({ email: 'nueva@test.cl', role: 'customer', token: 'new-access', refreshToken: 'new-refresh' })
    expect(JSON.parse(localStorage.getItem('CAOS-api-token'))).toBe('new-access')
    expect(JSON.parse(localStorage.getItem('CAOS-api-refresh-token'))).toBe('new-refresh')
  })

  it('consulta y crea pedidos autenticados', async () => {
    get.mockResolvedValue({ data: [{ id: 1 }] })
    post.mockResolvedValue({ data: { id: 2 } })

    await expect(listOrders('token-1', 'signal')).resolves.toEqual([{ id: 1 }])
    expect(get).toHaveBeenCalledWith('/api/v1/orders', { ...bearer('token-1'), signal: 'signal' })

    await expect(createOrder('token-1', { items: [] })).resolves.toEqual({ id: 2 })
    expect(post).toHaveBeenCalledWith('/api/v1/orders', { items: [] }, bearer('token-1'))
  })

  it('cambia el estado de un pedido con PATCH', async () => {
    patch.mockResolvedValue({ data: { id: 9, status: 'Enviado' } })

    await expect(changeApiOrderStatus('token-2', 9, 'Enviado')).resolves.toEqual({ id: 9, status: 'Enviado' })
    expect(patch).toHaveBeenCalledWith('/api/v1/orders/9/status', { status: 'Enviado' }, bearer('token-2'))
  })

  it('crea, actualiza y elimina productos según el id', async () => {
    post.mockResolvedValue({ data: { id: 5 } })
    put.mockResolvedValue({ data: { id: 5, name: 'Polera' } })

    await saveApiProduct('token-3', null, { name: 'Polera' })
    expect(post).toHaveBeenCalledWith('/api/v1/products', { name: 'Polera' }, bearer('token-3'))

    await saveApiProduct('token-3', 5, { name: 'Polera' })
    expect(put).toHaveBeenCalledWith('/api/v1/products/5', { name: 'Polera' }, bearer('token-3'))
    expect(post).toHaveBeenCalledTimes(1)

    await deleteApiProduct('token-3', 5)
    expect(del).toHaveBeenCalledWith('/api/v1/products/5', bearer('token-3'))
  })

  it('envía y lista mensajes de contacto', async () => {
    post.mockResolvedValue({ data: { id: 1 } })
    get.mockResolvedValue({ data: [{ id: 1 }] })

    await sendContactMessage({ name: 'Ana', email: 'ana@test.cl', message: 'Hola' })
    expect(post).toHaveBeenCalledWith('/api/v1/contact', { name: 'Ana', email: 'ana@test.cl', message: 'Hola' })

    await expect(listContactMessages('token-4', 'signal')).resolves.toEqual([{ id: 1 }])
    expect(get).toHaveBeenCalledWith('/api/v1/contact', { ...bearer('token-4'), signal: 'signal' })
  })

  it('elige el mensaje de la API o el texto alternativo', () => {
    expect(getApiErrorMessage({ response: { data: { message: 'Mensaje API' } } }, 'alternativo'))
      .toBe('Mensaje API')
    expect(getApiErrorMessage({ response: { data: { detail: 'Detalle API' } } }, 'alternativo'))
      .toBe('Detalle API')
    expect(getApiErrorMessage({}, 'alternativo')).toBe('alternativo')
    expect(getApiErrorMessage({ response: { data: { message: '  ' } } }, 'alternativo')).toBe('alternativo')
  })
})
