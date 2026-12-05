import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children }) {
  const { token } = useAuth()
  const location = useLocation()

  if (!token) {
    // no token: go to /login, remembering where the user was headed
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return children
}
