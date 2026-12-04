import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { login, meQueryKey } from '../../../api/auth'
import { setToken } from '../../../api/client'
import { buttonPrimary } from '../../../components/ui/button'
import {
  fieldErrorClass,
  inputClass,
  inputInvalidClass,
  labelClass,
} from '../../../components/ui/field'
import { AuthShell } from '../components/AuthShell'
import { readFormErrors } from '../../../lib/formErrors'
import { safeRedirect } from '../redirect'
import { loginSchema, type LoginValues } from '../schemas'

export default function LoginPage() {
  const [searchParams] = useSearchParams()
  const redirect = safeRedirect(searchParams.get('redirect'))
  const navigate = useNavigate()
  const queryClient = useQueryClient()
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
    onSuccess: (session) => {
      setToken(session.token)
      queryClient.setQueryData(meQueryKey, session.user)
      navigate(redirect, { replace: true })
    },
    onError: (error) => {
      const { fields, message } = readFormErrors(error)

      if (fields.email) {
        setError('email', { type: 'server', message: fields.email })
      }
      if (fields.password) {
        setError('password', { type: 'server', message: fields.password })
      }

      setFormError(message)
    },
  })

  const onSubmit = (values: LoginValues) => {
    setFormError(null)
    mutation.mutate(values)
  }

  return (
    <AuthShell
      mode="login"
      title="Sign in"
      subtitle="Your past orders and saved delivery details, in one place."
      redirect={redirect}
    >
      <form noValidate onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        {formError ? (
          <div
            role="alert"
            className="rounded-label border border-seal/40 bg-seal/5 px-3 py-2.5 text-[13px] leading-5 text-seal"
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

        <button type="submit" disabled={mutation.isPending} className={`${buttonPrimary} w-full`}>
          {mutation.isPending ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 border-t border-silver/50 pt-5 text-[13px] leading-5 text-ink/55">
        Ordering without an account? Guest checkout only asks for a phone number.{' '}
        <Link to="/" className="font-medium text-ink underline underline-offset-2 hover:text-seal">
          Keep browsing
        </Link>
      </p>
    </AuthShell>
  )
}
