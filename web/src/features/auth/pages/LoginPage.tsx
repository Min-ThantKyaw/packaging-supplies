import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { login, meQueryKey } from '../../../api/auth'
import { ApiError, setToken } from '../../../api/client'
import { PageFallback } from '../../../components/ui/PageFallback'
import { readFormErrors } from '../../../lib/formErrors'
import { safeRedirect } from '../redirect'
import { loginSchema, type LoginValues } from '../schemas'
import { useSession } from '../session'

const labelClass = 'block text-sm font-semibold text-ink/80 sm:text-[13px]'
const inputClass =
  'mt-1.5 block min-h-12 w-full rounded-control border border-line bg-card px-3.5 py-3 text-base text-ink transition-colors placeholder:text-muted/60 focus:border-accent disabled:opacity-60 sm:text-[15px]'
const inputInvalidClass = 'border-danger'
const fieldErrorClass = 'mt-1.5 text-sm text-danger sm:text-[13px]'

export default function LoginPage() {
  const [searchParams] = useSearchParams()
  const redirect = safeRedirect(searchParams.get('redirect'))
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const session = useSession()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (result) => {
      setToken(result.token)
      queryClient.setQueryData(meQueryKey, result.user)
      navigate(redirect, { replace: true })
    },
    onError: (error) => {
      const { fields, message } = readFormErrors(error)

      // Invalid credentials are an authentication error, not a field typo:
      // show them in the alert rather than duplicating it under Email.
      if (error instanceof ApiError && error.status === 422 && fields.email) {
        setFormError(fields.email)
        return
      }

      if (fields.email) {
        setError('email', { type: 'server', message: fields.email })
      }
      if (fields.password) {
        setError('password', { type: 'server', message: fields.password })
      }

      if (error instanceof ApiError && error.status === 429) {
        setFormError('Too many attempts. Please try again in a minute.')
      } else {
        setFormError(message)
      }
    },
  })

  if (session.status === 'authenticated') {
    return <Navigate to={redirect} replace />
  }

  if (session.status === 'loading') {
    return <PageFallback />
  }

  if (session.status === 'error') {
    return (
      <div className="grid min-h-dvh place-items-center bg-surface px-5 text-ink">
        <div className="w-full max-w-sm rounded-card border border-line bg-card p-5 text-center">
          <h1 className="text-lg font-bold [font-stretch:88%]">Could not reach the shop</h1>
          <p className="mt-2 text-sm leading-6 text-muted">
            Your session did not load. Check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => session.refetch()}
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-control border border-line bg-card px-4 text-sm font-semibold text-ink hover:bg-surface"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  const onSubmit = (values: LoginValues) => {
    setFormError(null)
    mutation.mutate(values)
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-ink">
      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-3 px-5 pt-5 sm:px-6 lg:max-w-5xl lg:px-8 lg:pt-8">
        <Link to="/" className="flex min-h-11 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-control bg-accent text-sm font-bold text-white [font-stretch:88%]">
            MG
          </span>
          <span className="text-base font-bold tracking-tight [font-stretch:92%]">
            MG Packaging
          </span>
        </Link>
        <Link
          to="/"
          className="inline-flex min-h-11 items-center text-[13px] font-semibold text-muted transition-colors hover:text-ink"
        >
          Back to shop
        </Link>
      </header>

      <main className="flex flex-1 items-start justify-center px-5 py-5 sm:px-6 lg:items-center lg:px-8 lg:py-10">
        <div className="w-full max-w-sm">
          <h1 className="text-[28px] leading-tight font-bold tracking-tight text-ink [font-stretch:84%] sm:text-[34px]">
            Sign in
          </h1>

          <form noValidate onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            {formError ? (
              <div
                role="alert"
                className="rounded-control border border-danger/30 bg-danger-soft px-3.5 py-3 text-sm leading-5 text-danger"
              >
                {formError}
              </div>
            ) : null}

            <div>
              <label htmlFor="login-email" className={labelClass}>
                Email
              </label>
              <input
                id="login-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                className={`${inputClass} ${errors.email ? inputInvalidClass : ''}`}
                {...register('email')}
              />
              {errors.email ? (
                <p id="login-email-error" className={fieldErrorClass}>
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="login-password" className={labelClass}>
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                enterKeyHint="done"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                className={`${inputClass} ${errors.password ? inputInvalidClass : ''}`}
                {...register('password')}
              />
              {errors.password ? (
                <p id="login-password-error" className={fieldErrorClass}>
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={mutation.isPending}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-control bg-accent-strong px-4 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-ink disabled:pointer-events-none disabled:opacity-50"
            >
              {mutation.isPending ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
