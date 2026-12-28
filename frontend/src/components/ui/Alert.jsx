import { CircleAlert, CircleCheck, Info } from 'lucide-react'

const variants = {
  error: {
    wrapper: 'border-red-200 bg-red-50 text-red-800',
    icon: 'text-red-500',
    Icon: CircleAlert,
  },
  success: {
    wrapper: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: 'text-emerald-500',
    Icon: CircleCheck,
  },
  info: {
    wrapper: 'border-indigo-200 bg-indigo-50 text-indigo-800',
    icon: 'text-indigo-500',
    Icon: Info,
  },
}

export default function Alert({ variant = 'info', children, className = '' }) {
  const style = variants[variant] ?? variants.info
  const Icon = style.Icon

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm ${style.wrapper} ${className}`}
    >
      <Icon
        aria-hidden="true"
        className={`mt-0.5 h-4 w-4 shrink-0 ${style.icon}`}
      />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
