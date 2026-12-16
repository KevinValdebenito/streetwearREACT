import { Register } from '../components/Register'
import { useNavigate } from 'react-router-dom'

export function RegisterPage({ onRegister }) {
  const navigate = useNavigate()

  return <Register onRegister={onRegister} onBack={() => navigate('/login')} />
}
