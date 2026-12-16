import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Register } from '../components/Register'

const { get, post } = vi.hoisted(() => {
  vi.stubEnv('VITE_CATALOG_API_URL', '/caos-api')
  return { get: vi.fn(), post: vi.fn() }
})

vi.mock('axios', () => ({
  default: {
    create: () => ({
      get,
      post,
      interceptors: { response: { use: vi.fn() } }
    })
  }
}))

function renderRegister(onRegister = vi.fn()) {
  render(<MemoryRouter><Register onRegister={onRegister} onBack={vi.fn()} /></MemoryRouter>)
  return onRegister
}

async function completeForm({ password = 'secreto123', confirm = 'secreto123' } = {}) {
  await userEvent.type(screen.getByLabelText('Nombre completo'), 'Nueva Persona')
  await userEvent.type(screen.getByLabelText('Correo electrónico'), 'nueva@test.cl')
  await userEvent.type(screen.getByLabelText('Contraseña'), password)
  await userEvent.type(screen.getByLabelText('Repite la contraseña'), confirm)
}

beforeEach(() => {
  get.mockReset()
  post.mockReset()
  localStorage.clear()
})

describe('registro de clientes', () => {
  it('valida todos los campos antes de enviar', async () => {
    renderRegister()
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/revisa los campos/i)
    expect(screen.getByText('Escribe tu nombre.')).toBeInTheDocument()
    expect(screen.getByText('El correo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument()
    expect(screen.getByText('Repite la contraseña.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('exige una contraseña de al menos 8 caracteres y que coincida', async () => {
    renderRegister()
    await completeForm({ password: 'corta', confirm: 'otra' })
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(screen.getByText(/al menos 8 caracteres/i)).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('crea la cuenta, inicia sesión y avisa al padre', async () => {
    post
      .mockResolvedValueOnce({ data: { id: 7, email: 'nueva@test.cl', role: 'customer' } })
      .mockResolvedValueOnce({ data: { token: 'new-access', refreshToken: 'new-refresh' } })
    get.mockResolvedValue({ data: { email: 'nueva@test.cl', role: 'customer' } })
    const onRegister = renderRegister()

    await completeForm()
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(post).toHaveBeenNthCalledWith(1, '/api/v1/auth/register', {
      name: 'Nueva Persona',
      email: 'nueva@test.cl',
      password: 'secreto123'
    })
    expect(post).toHaveBeenNthCalledWith(2, '/api/v1/auth/login', {
      email: 'nueva@test.cl',
      password: 'secreto123'
    })
    expect(onRegister).toHaveBeenCalledWith({
      email: 'nueva@test.cl',
      role: 'customer',
      token: 'new-access',
      refreshToken: 'new-refresh'
    })
  })

  it('muestra el error del correo cuando ya está registrado', async () => {
    post.mockRejectedValue({
      response: { status: 409, data: { detail: 'El correo ya está registrado' } }
    })
    const onRegister = renderRegister()

    await completeForm()
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('El correo ya está registrado')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent(/no pudimos crear la cuenta/i)
    expect(onRegister).not.toHaveBeenCalled()
  })

  it('ubica los errores de validación que devuelve la API en cada campo', async () => {
    post.mockRejectedValue({
      response: {
        status: 400,
        data: { detail: 'Revisa los datos enviados', errors: { password: 'La contraseña es demasiado común' } }
      }
    })
    renderRegister()

    await completeForm()
    await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))

    expect(await screen.findByText('La contraseña es demasiado común')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Revisa los datos enviados')
  })
})
