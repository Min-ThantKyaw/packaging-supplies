import { isApiError } from '../api/client'

export type FormErrors = {
  fields: Record<string, string>
  message: string | null
}

/**
 * Turns a failed API call into per-field messages plus a form-level message.
 * Laravel's 422 body is `{ message, errors: { field: [messages] } }`; anything
 * without that shape (network failure, 500) becomes the form-level message.
 */
export function readFormErrors(error: unknown): FormErrors {
  if (!isApiError(error)) {
    return {
      fields: {},
      message: 'Could not reach the shop. Check your connection and try again.',
    }
  }

  const fields: Record<string, string> = {}

  for (const [field, messages] of Object.entries(error.errors)) {
    if (messages[0]) {
      fields[field] = messages[0]
    }
  }

  return {
    fields,
    message: Object.keys(fields).length > 0 ? null : error.message,
  }
}
