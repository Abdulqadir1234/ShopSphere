import { Link } from 'react-router-dom'
import { ArrowLeft, ShieldX } from 'lucide-react'

export default function ForbiddenPage() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:px-6">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <ShieldX aria-hidden="true" className="h-7 w-7" />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-wide text-red-600">
        403 — Access denied
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        You do not have permission to view this page
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        This area is restricted to administrators. If you believe this is a
        mistake, contact the store owner.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          Back to home
        </Link>
        <Link
          to="/account"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Go to my account
        </Link>
      </div>
    </div>
  )
}
