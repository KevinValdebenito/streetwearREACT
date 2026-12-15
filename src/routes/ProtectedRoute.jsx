import { Navigate, useLocation } from 'react-router-dom'

export function ProtectedRoute({ user, role, children }) {
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (user.role !== role) {
    return <Navigate to="/" replace />
  }

  return children
}
