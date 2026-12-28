import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import ForbiddenPage from '../../pages/ForbiddenPage'
import PageLoader from '../ui/PageLoader'

export default function AdminRoute() {
  const status = useAuthStore((state) => state.status)
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)
  const location = useLocation()

  if (!initialized || status === 'loading') {
    return <PageLoader label="Checking your session…" />
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (user?.role !== 'admin') {
    return <ForbiddenPage />
  }

  return <Outlet />
}
