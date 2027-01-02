import { ApiError } from '../api/client'

export type FormErrors = {
  fields: Record<string, string>
  message: string | null
}

export function readFormErrors(error: unknown): FormErrors {
  if (error instanceof ApiError) {
    const fields: Record<string, string> = {}

    for (const [field, messages] of Object.entries(error.errors)) {
      if (messages[0]) {
        fields[field] = messages[0]
      }
    }

    return {
      fields,
      message: error.message || null,
    }
  }

  return {
    fields: {},
    message: error instanceof Error ? error.message : 'Something went wrong.',
  }
}
