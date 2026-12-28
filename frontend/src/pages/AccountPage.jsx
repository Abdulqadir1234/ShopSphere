import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  CircleUser,
  KeyRound,
  Mail,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react'
import Alert from '../components/ui/Alert'
import Input from '../components/ui/Input'
import PasswordInput from '../components/ui/PasswordInput'
import { useAuthStore } from '../stores/authStore'

function getInitials(name) {
  const initials = (name ?? '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  return initials || 'U'
}

function formatMemberSince(value) {
  if (!value) {
    return null
  }

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  return new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(date)
}

export default function AccountPage() {
  const user = useAuthStore((state) => state.user)
  const updateProfile = useAuthStore((state) => state.updateProfile)
  const updatePassword = useAuthStore((state) => state.updatePassword)

  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  const profileForm = useForm({
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  })

  const passwordForm = useForm({
    defaultValues: {
      current_password: '',
      password: '',
      password_confirmation: '',
    },
  })

  const { reset: resetProfile } = profileForm

  useEffect(() => {
    resetProfile({ name: user?.name ?? '', email: user?.email ?? '' })
  }, [user, resetProfile])

  const onProfileSubmit = async (values) => {
    setProfileError('')
    setProfileSuccess('')

    try {
      await updateProfile(values)
      setProfileSuccess('Your profile has been updated.')
    } catch (error) {
      const normalized = error.normalized
      let mapped = false

      ;['name', 'email'].forEach((field) => {
        const messages = normalized?.errors?.[field]
        if (messages?.length) {
          profileForm.setError(field, {
            type: 'server',
            message: messages[0],
          })
          mapped = true
        }
      })

      if (!mapped) {
        setProfileError(
          normalized?.message ??
            'Unable to update your profile. Please try again.',
        )
      }
    }
  }

  const onPasswordSubmit = async (values) => {
    setPasswordError('')
    setPasswordSuccess('')

    try {
      await updatePassword(values)
      passwordForm.reset()
      setPasswordSuccess(
        'Password updated. Any other devices signed in to your account have been signed out.',
      )
    } catch (error) {
      const normalized = error.normalized
      let mapped = false

      ;['current_password', 'password', 'password_confirmation'].forEach(
        (field) => {
          const messages = normalized?.errors?.[field]
          if (messages?.length) {
            passwordForm.setError(field, {
              type: 'server',
              message: messages[0],
            })
            mapped = true
          }
        },
      )

      if (!mapped) {
        setPasswordError(
          normalized?.message ??
            'Unable to update your password. Please try again.',
        )
      }
    }
  }

  if (!user) {
    return null
  }

  const isAdmin = user.role === 'admin'
  const memberSince = formatMemberSince(user.created_at)

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: {
      errors: profileErrors,
      isSubmitting: isProfileSubmitting,
      isDirty: isProfileDirty,
    },
  } = profileForm

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    getValues: getPasswordValues,
    formState: {
      errors: passwordErrors,
      isSubmitting: isPasswordSubmitting,
    },
  } = passwordForm

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          My account
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Manage your personal details and password.
        </p>
      </header>

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-lg font-semibold text-white shadow-sm shadow-indigo-600/25"
            >
              {getInitials(user.name)}
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-semibold text-slate-900">
                {user.name}
              </h2>
              <p className="truncate text-sm text-slate-500">{user.email}</p>
              {memberSince && (
                <p className="mt-1 text-xs text-slate-400">
                  Member since {memberSince}
                </p>
              )}
            </div>
          </div>

          <span
            className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
              isAdmin
                ? 'bg-indigo-50 text-indigo-700 ring-indigo-200'
                : 'bg-slate-100 text-slate-700 ring-slate-200'
            }`}
          >
            <ShieldCheck aria-hidden="true" className="h-3.5 w-3.5" />
            {isAdmin ? 'Administrator' : 'Customer'}
          </span>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <CircleUser aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Profile details
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Update your name and email address.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleProfileSubmit(onProfileSubmit)}
            noValidate
            className="mt-6 space-y-5"
          >
            {profileError && <Alert variant="error">{profileError}</Alert>}
            {profileSuccess && (
              <Alert variant="success">{profileSuccess}</Alert>
            )}

            <Input
              label="Full name"
              type="text"
              autoComplete="name"
              icon={User}
              error={profileErrors.name?.message}
              {...registerProfile('name', {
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
              icon={Mail}
              error={profileErrors.email?.message}
              {...registerProfile('email', {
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

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isProfileSubmitting || !isProfileDirty}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProfileSubmitting ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  />
                ) : (
                  <Save aria-hidden="true" className="h-4 w-4" />
                )}
                {isProfileSubmitting ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <KeyRound aria-hidden="true" className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Change password
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Use at least 8 characters with a letter and a number.
              </p>
            </div>
          </div>

          <form
            onSubmit={handlePasswordSubmit(onPasswordSubmit)}
            noValidate
            className="mt-6 space-y-5"
          >
            {passwordError && <Alert variant="error">{passwordError}</Alert>}
            {passwordSuccess && (
              <Alert variant="success">{passwordSuccess}</Alert>
            )}

            <PasswordInput
              label="Current password"
              autoComplete="current-password"
              icon={KeyRound}
              error={passwordErrors.current_password?.message}
              {...registerPassword('current_password', {
                required: 'Current password is required.',
              })}
            />

            <PasswordInput
              label="New password"
              autoComplete="new-password"
              icon={KeyRound}
              error={passwordErrors.password?.message}
              {...registerPassword('password', {
                required: 'New password is required.',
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
                  different: (value) =>
                    value !== getPasswordValues('current_password') ||
                    'New password must be different from your current password.',
                },
              })}
            />

            <PasswordInput
              label="Confirm new password"
              autoComplete="new-password"
              icon={KeyRound}
              error={passwordErrors.password_confirmation?.message}
              {...registerPassword('password_confirmation', {
                required: 'Please confirm your new password.',
                validate: (value) =>
                  value === getPasswordValues('password') ||
                  'Passwords do not match.',
              })}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isPasswordSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:bg-indigo-700 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPasswordSubmitting ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  />
                ) : (
                  <KeyRound aria-hidden="true" className="h-4 w-4" />
                )}
                {isPasswordSubmitting ? 'Updating…' : 'Update password'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}
