import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { LoaderCircle, Lock, Mail, User, UserPlus } from 'lucide-react'
import AuthCard from '../components/auth/AuthCard'
import Alert from '../components/ui/Alert'
import Input from '../components/ui/Input'
import PasswordInput from '../components/ui/PasswordInput'
import { useAuthStore } from '../stores/authStore'

const FIELD_NAMES = ['name', 'email', 'password', 'password_confirmation']

export default function RegisterPage() {
  const registerUser = useAuthStore((state) => state.register)
  const navigate = useNavigate()
  const [formError, setFormError] = useState('')

  const {
    register,
    handleSubmit,
    getValues,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
    },
  })

  const onSubmit = async (values) => {
    setFormError('')

    try {
      await registerUser(values)
      navigate('/account', { replace: true })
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
          normalized?.message ?? 'Unable to create your account. Please try again.',
        )
      }
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Join ShopSphere in less than a minute"
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-indigo-600 transition hover:text-indigo-700"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && <Alert variant="error">{formError}</Alert>}

        <Input
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Jane Doe"
          icon={User}
          error={errors.name?.message}
          {...register('name', {
            required: 'Full name is required.',
            maxLength: {
              value: 255,
              message: 'Name may not be longer than 255 characters.',
            },
          })}
        />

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
            maxLength: {
              value: 255,
              message: 'Email may not be longer than 255 characters.',
            },
          })}
        />

        <div>
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            icon={Lock}
            error={errors.password?.message}
            {...register('password', {
              required: 'Password is required.',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters.',
              },
              validate: {
                hasLetter: (value) =>
                  /[A-Za-z]/.test(value) ||
                  'Password must include at least one letter.',
                hasNumber: (value) =>
                  /\d/.test(value) ||
                  'Password must include at least one number.',
              },
            })}
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Use at least 8 characters, including a letter and a number.
          </p>
        </div>

        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          icon={Lock}
          error={errors.password_confirmation?.message}
          {...register('password_confirmation', {
            required: 'Please confirm your password.',
            validate: (value) =>
              value === getValues('password') || 'Passwords do not match.',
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
            <UserPlus aria-hidden="true" className="h-4 w-4" />
          )}
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </button>

        <p className="text-center text-xs text-slate-500">
          By creating an account you agree to keep your login details private.
        </p>
      </form>
    </AuthCard>
  )
}
