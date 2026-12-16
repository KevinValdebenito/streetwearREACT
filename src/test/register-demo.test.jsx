import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { Register } from '../components/Register'

describe('registro sin conexión a la API', () => {
  it('muestra el formulario pero deshabilita el envío', () => {
    render(<MemoryRouter><Register onRegister={vi.fn()} onBack={vi.fn()} /></MemoryRouter>)

    expect(screen.getByLabelText('Nombre completo')).toBeInTheDocument()
    expect(screen.getByLabelText('Correo electrónico')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Crear cuenta' })).toBeDisabled()
  })
})
