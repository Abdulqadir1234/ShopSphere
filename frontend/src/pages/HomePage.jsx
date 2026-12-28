import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  KeyRound,
  Package,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import api from '../lib/api'
import { useAuthStore } from '../stores/authStore'

const features = [
  {
    icon: ShieldCheck,
    title: 'Secure accounts',
    description:
      'Passwords are hashed, sessions use revocable Sanctum bearer tokens, and failed logins are rate limited.',
  },
  {
    icon: KeyRound,
    title: 'Role-based access',
    description:
      'Customers and administrators have separate capabilities, enforced by the API — not just hidden in the UI.',
  },
  {
    icon: Package,
    title: 'Built for shopping',
    description:
      'The product catalog, cart, checkout and order tracking arrive in the next phases.',
  },
]

const healthStyles = {
  loading: {
    wrapper: 'border-slate-200 bg-white text-slate-600',
    dot: 'bg-amber-400',
  },
  ok: {
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    dot: 'bg-emerald-500',
  },
  error: {
    wrapper: 'border-red-200 bg-red-50 text-red-700',
    dot: 'bg-red-500',
  },
}

export default function HomePage() {
  const user = useAuthStore((state) => state.user)
  const [health, setHealth] = useState({
    state: 'loading',
    message: 'Checking API connection…',
  })

  useEffect(() => {
    let cancelled = false

    api
      .get('/health')
      .then(({ data }) => {
        if (!cancelled) {
          setHealth({
            state: 'ok',
            message: `${data.service} API is reachable`,
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setHealth({
            state: 'error',
            message: error.normalized?.message ?? 'Unable to reach the API.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const firstName = user?.name?.split(' ').filter(Boolean)[0]
  const healthStyle = healthStyles[health.state]

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-b from-indigo-50/80 via-white to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 flex justify-center opacity-60 blur-3xl"
        >
          <div className="h-72 w-72 rounded-full bg-indigo-200" />
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
              <Sparkles aria-hidden="true" className="h-3.5 w-3.5" />
              {user
                ? `Welcome back${firstName ? `, ${firstName}` : ''}`
                : 'Accounts are live'}
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Everything you need, all in one{' '}
              <span className="text-indigo-600">sphere</span>.
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              ShopSphere is a modern e-commerce platform. Create your account
              today to manage your profile and get ready for the storefront.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {user ? (
                <>
                  <Link
                    to="/account"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
                  >
                    Go to my account
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
                    >
                      Open admin area
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
                  >
                    Create an account
                    <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20"
                  >
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                <feature.icon aria-hidden="true" className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-base font-semibold text-slate-900">
                {feature.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <div
            role="status"
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${healthStyle.wrapper}`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${healthStyle.dot}`}
            />
            {health.message}
          </div>
        </div>
      </section>
    </div>
  )
}
