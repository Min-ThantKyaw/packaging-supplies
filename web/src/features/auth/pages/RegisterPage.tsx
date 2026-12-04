import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { register as registerAccount, meQueryKey } from '../../../api/auth'
import { setToken } from '../../../api/client'
import { buttonPrimary } from '../../../components/ui/button'
import {
  fieldErrorClass,
  fieldHintClass,
  inputClass,
  inputInvalidClass,
  labelClass,
} from '../../../components/ui/field'
import { AuthShell } from '../components/AuthShell'
import { readFormErrors } from '../../../lib/formErrors'
import { safeRedirect } from '../redirect'
import { registerSchema, type RegisterValues } from '../schemas'

export default function RegisterPage() {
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
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', password_confirmation: '' },
  })

  const mutation = useMutation({
    mutationFn: registerAccount,
    onSuccess: (session) => {
      setToken(session.token)
      queryClient.setQueryData(meQueryKey, session.user)
      navigate(redirect, { replace: true })
    },
    onError: (error) => {
      const { fields, message } = readFormErrors(error)

      for (const field of ['name', 'email', 'password', 'password_confirmation'] as const) {
        if (fields[field]) {
          setError(field, { type: 'server', message: fields[field] })
        }
      }

      setFormError(message)
    },
  })

  const onSubmit = (values: RegisterValues) => {
    setFormError(null)
    mutation.mutate(values)
  }

  return (
    <AuthShell
      mode="register"
      title="Create an account"
      subtitle="Save your delivery details and repeat the same packs without retyping them."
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
          <label htmlFor="register-name" className={labelClass}>
            Name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            className={`${inputClass} ${errors.name ? inputInvalidClass : ''}`}
            {...register('name')}
          />
          {errors.name ? (
            <p id="register-name-error" className={fieldErrorClass}>
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className={labelClass}>
            Email
          </label>
          <input
            id="register-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            className={`${inputClass} ${errors.email ? inputInvalidClass : ''}`}
            {...register('email')}
          />
          {errors.email ? (
            <p id="register-email-error" className={fieldErrorClass}>
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'register-password-error' : 'register-password-hint'
            }
            className={`${inputClass} ${errors.password ? inputInvalidClass : ''}`}
            {...register('password')}
          />
          {errors.password ? (
            <p id="register-password-error" className={fieldErrorClass}>
              {errors.password.message}
            </p>
          ) : (
            <p id="register-password-hint" className={fieldHintClass}>
              At least 8 characters.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="register-password-confirmation" className={labelClass}>
            Confirm password
          </label>
          <input
            id="register-password-confirmation"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(errors.password_confirmation)}
            aria-describedby={
              errors.password_confirmation ? 'register-password-confirmation-error' : undefined
            }
            className={`${inputClass} ${errors.password_confirmation ? inputInvalidClass : ''}`}
            {...register('password_confirmation')}
          />
          {errors.password_confirmation ? (
            <p id="register-password-confirmation-error" className={fieldErrorClass}>
              {errors.password_confirmation.message}
            </p>
          ) : null}
        </div>

        <button type="submit" disabled={mutation.isPending} className={`${buttonPrimary} w-full`}>
          {mutation.isPending ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  )
}
