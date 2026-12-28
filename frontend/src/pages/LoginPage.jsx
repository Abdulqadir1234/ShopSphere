import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LoaderCircle, Lock, LogIn, Mail } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard'
import Alert from '../components/ui/Alert'
import Input from '../components/ui/Input'
import PasswordInput from '../components/ui/PasswordInput'
import { useAuthStore } from '../stores/authStore'

const FIELD_NAMES = ['email', 'password']

export default function LoginPage() {
  const login = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const location = useLocation()
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { email: '', password: '' },
  })

  const redirectFrom = location.state?.from?.pathname
  const target =
    redirectFrom && redirectFrom.startsWith('/') && redirectFrom !== '/login'
      ? redirectFrom
      : '/'

  const onSubmit = async (values) => {
    setFormError('')

    try {
      await login(values)
      navigate(target, { replace: true })
    } catch (error) {
      const normalized = error.normalized
      let mapped = false

      if (normalized?.errors) {
        FIELD_NAMES.forEach((field) => {
          const messages = normalized.errors[field]
          if (messages?.length) {
            setError(field, { type: 'server', message: messages[0] })
            mapped = true
          }
        })
      }

      if (!mapped) {
        setFormError(
          normalized?.message ?? 'Unable to sign in. Please try again.',
        )
      }
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Sign in to your ShopSphere account"
      footer={
        <>
          New to ShopSphere?{' '}
          <Link
            to="/register"
            className="font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && <Alert variant="error">{formError}</Alert>}

        <Input
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={Mail}
          error={errors.email?.message}
          {...register('email', {
            required: 'Email address is required.',
            pattern: {
              value: /^\S+@\S+\.\S+$/,
              message: 'Enter a valid email address.',
            },
          })}
        />

        <PasswordInput
          label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          icon={Lock}
          error={errors.password?.message}
          {...register('password', {
            required: 'Password is required.',
          })}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <LoaderCircle
              aria-hidden="true"
              className="h-4 w-4 animate-spin"
            />
          ) : (
            <LogIn aria-hidden="true" className="h-4 w-4" />
          )}
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthCard>
  )
}
