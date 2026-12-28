import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CircleCheck,
  LayoutDashboard,
  LoaderCircle,
} from 'lucide-react'
import Alert from '../components/ui/Alert'
import api from '../lib/api'
import { useAuthStore } from '../stores/authStore'

export default function AdminPage() {
  const user = useAuthStore((state) => state.user)
  const [verification, setVerification] = useState({
    state: 'loading',
    message: '',
  })

  useEffect(() => {
    let cancelled = false

    api
      .get('/admin/me')
      .then(({ data }) => {
        if (!cancelled) {
          setVerification({
            state: 'ok',
            message: `Backend confirmed admin access for ${data.data.email}.`,
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setVerification({
            state: 'error',
            message:
              error.normalized?.message ??
              'Could not verify admin access with the API.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20">
          <LayoutDashboard aria-hidden="true" className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Admin area
          </h1>
          <p className="text-sm text-slate-500">
            Role-restricted area for ShopSphere administrators.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-semibold text-slate-900">
          Welcome, {user?.name}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          You are signed in with the{' '}
          <span className="font-semibold text-indigo-700">admin</span> role.
          The full dashboard — products, categories, inventory, customers,
          orders, coupons and reviews — arrives in Phase 8.
        </p>

        <div className="mt-5">
          {verification.state === 'loading' && (
            <p className="flex items-center gap-2 text-sm text-slate-500">
              <LoaderCircle
                aria-hidden="true"
                className="h-4 w-4 animate-spin"
              />
              Verifying admin access with the API…
            </p>
          )}
          {verification.state === 'ok' && (
            <div
              role="status"
              className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
            >
              <CircleCheck
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-emerald-500"
              />
              <span>{verification.message}</span>
            </div>
          )}
          {verification.state === 'error' && (
            <Alert variant="error">{verification.message}</Alert>
          )}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/account"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            My account
          </Link>
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            Back to home
          </Link>
        </div>
      </div>
    </div>
  )
}
