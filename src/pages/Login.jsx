import { Login } from '../components/Login'
import { useLocation, useNavigate } from 'react-router-dom'

export function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const location = useLocation()

  return <Login
    onLogin={(user) => onLogin(user, location.state?.from?.pathname)}
    onBack={() => navigate('/')}
  />
}
