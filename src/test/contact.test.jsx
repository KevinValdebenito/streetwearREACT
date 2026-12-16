import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ContactPage } from '../pages/Contact'

const { post } = vi.hoisted(() => {
  vi.stubEnv('VITE_CATALOG_API_URL', '/caos-api')
  return { post: vi.fn() }
})

vi.mock('axios', () => ({
  default: {
    create: () => ({
      post,
      interceptors: { response: { use: vi.fn() } }
    })
  }
}))

function renderContact() {
  return render(<MemoryRouter><ContactPage /></MemoryRouter>)
}

beforeEach(() => {
  post.mockReset()
  HTMLDialogElement.prototype.showModal = vi.fn()
})

describe('página de contacto', () => {
  it('muestra un error por cada campo obligatorio vacío', async () => {
    renderContact()
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/completa los campos/i)
    expect(screen.getByText('Escribe tu nombre.')).toBeInTheDocument()
    expect(screen.getByText('El correo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('Escribe tu mensaje.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('marca el correo cuando el formato no es válido', async () => {
    renderContact()
    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    await userEvent.type(screen.getByLabelText('Correo'), 'ana-sin-arroba')
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola CAOS')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(screen.getByText('Escribe un correo válido.')).toBeInTheDocument()
    expect(post).not.toHaveBeenCalled()
  })

  it('envía el mensaje y abre la confirmación', async () => {
    post.mockResolvedValue({ data: { id: 1 } })
    renderContact()

    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    await userEvent.type(screen.getByLabelText('Correo'), 'ana@test.cl')
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Quiero una tabla')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(post).toHaveBeenCalledWith('/api/v1/contact', {
      name: 'Ana',
      email: 'ana@test.cl',
      message: 'Quiero una tabla'
    })
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalled()
    expect(screen.getByLabelText('Nombre')).toHaveValue('')
  })

  it('muestra un aviso cuando el envío falla', async () => {
    post.mockRejectedValue(new Error('sin red'))
    renderContact()

    await userEvent.type(screen.getByLabelText('Nombre'), 'Ana')
    await userEvent.type(screen.getByLabelText('Correo'), 'ana@test.cl')
    await userEvent.type(screen.getByLabelText('Mensaje'), 'Hola')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar mensaje' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/no pudimos enviar/i)
  })
})
