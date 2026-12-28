import { LoaderCircle, ShoppingBag } from 'lucide-react'

export default function PageLoader({ label = 'Loading…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/20">
        <ShoppingBag aria-hidden="true" className="h-6 w-6" />
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-500">
        <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
        <span>{label}</span>
      </div>
    </div>
  )
}
