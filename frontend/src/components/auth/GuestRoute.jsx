import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import PageLoader from '../ui/PageLoader'

export default function GuestRoute() {
  const status = useAuthStore((state) => state.status)
  const initialized = useAuthStore((state) => state.initialized)
  const location = useLocation()

  if (!initialized || status === 'loading') {
    return <PageLoader label="Checking your session…" />
  }

  if (status === 'authenticated') {
    const from = location.state?.from?.pathname
    const target = from && from.startsWith('/') ? from : '/'

    return <Navigate to={target} replace />
  }

  return <Outlet />
}
