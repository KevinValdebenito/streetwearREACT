import { Login } from '../components/Login'
import { useLocation, useNavigate } from 'react-router-dom'

const homeByRole = { admin: '/admin', employee: '/pedidos', customer: '/mi-cuenta' }

const allowedFrom = {
  admin: ['/admin'],
  employee: ['/pedidos'],
  customer: ['/mi-cuenta', '/checkout']
}

function isAllowedFrom(role, pathname) {
  if (!pathname) return false
  return (allowedFrom[role] ?? []).some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
}

export function LoginPage({ onLogin }) {
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogin = (user) => {
    const from = location.state?.from?.pathname
    onLogin(user, isAllowedFrom(user.role, from) ? from : homeByRole[user.role] ?? '/')
  }

  return <Login onLogin={handleLogin} onBack={() => navigate('/')} />
}
