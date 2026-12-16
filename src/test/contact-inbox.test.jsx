import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ContactInboxPage } from '../pages/ContactInbox'

const { get } = vi.hoisted(() => {
  vi.stubEnv('VITE_CATALOG_API_URL', '/caos-api')
  return { get: vi.fn() }
})

vi.mock('axios', () => ({
  default: {
    create: () => ({
      get,
      interceptors: { response: { use: vi.fn() } }
    })
  }
}))

function renderInbox(token = 'admin-token') {
  return render(<MemoryRouter><ContactInboxPage token={token} /></MemoryRouter>)
}

beforeEach(() => {
  get.mockReset()
})

describe('bandeja de contacto', () => {
  it('muestra los mensajes recibidos', async () => {
    get.mockResolvedValue({
      data: [
        {
          id: 1,
          name: 'Ana',
          email: 'ana@test.cl',
          message: 'Quiero una tabla',
          createdAt: '2026-12-15T12:00:00Z'
        }
      ]
    })
    renderInbox()

    expect(await screen.findByRole('heading', { name: 'Ana' })).toBeInTheDocument()
    expect(screen.getByText(/ana@test\.cl/)).toBeInTheDocument()
    expect(screen.getByText('Quiero una tabla')).toBeInTheDocument()
    expect(get).toHaveBeenCalledWith('/api/v1/contact', expect.objectContaining({
      headers: { Authorization: 'Bearer admin-token' },
      signal: expect.any(AbortSignal)
    }))
  })

  it('avisa cuando la bandeja está vacía', async () => {
    get.mockResolvedValue({ data: [] })
    renderInbox()

    expect(await screen.findByText('Aún no hay mensajes de contacto.')).toBeInTheDocument()
  })

  it('muestra un error cuando la consulta falla', async () => {
    get.mockRejectedValue(new Error('sin red'))
    renderInbox()

    expect(await screen.findByRole('alert')).toHaveTextContent(/no pudimos cargar los mensajes/i)
  })

  it('pide conectarse a la API cuando no hay token', () => {
    renderInbox(null)

    expect(screen.getByText(/conéctate a la api/i)).toBeInTheDocument()
    expect(get).not.toHaveBeenCalled()
  })
})
