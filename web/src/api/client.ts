import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

const TOKEN_KEY = 'auth_token'

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api'

export type ValidationErrors = Record<string, string[]>

type ApiErrorPayload = {
  message?: string
  errors?: ValidationErrors
}

export class ApiError extends Error {
  readonly status: number
  readonly errors: ValidationErrors

  constructor(message: string, status: number, errors: ValidationErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

const tokenListeners = new Set<() => void>()

function notifyTokenChange(): void {
  for (const listener of tokenListeners) {
    listener()
  }
}

export function getToken(): string | null {
  return window.localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string): void {
  if (getToken() === token) {
    return
  }

  window.localStorage.setItem(TOKEN_KEY, token)
  notifyTokenChange()
}

export function clearToken(): void {
  if (getToken() === null) {
    return
  }

  window.localStorage.removeItem(TOKEN_KEY)
  notifyTokenChange()
}

export function subscribeToToken(listener: () => void): () => void {
  tokenListeners.add(listener)

  function onStorage(event: StorageEvent) {
    if (event.key === TOKEN_KEY) {
      listener()
    }
  }

  window.addEventListener('storage', onStorage)

  return () => {
    tokenListeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export const client = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
  timeout: 15_000,
})

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken()

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }

  return config
})

client.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorPayload>) => {
    const status = error.response?.status ?? 0
    const payload = error.response?.data
    const message = payload?.message ?? (error.message || 'Something went wrong.')
    const errors = payload?.errors ?? {}

    if (status === 401 && getToken()) {
      clearToken()
    }

    return Promise.reject(new ApiError(message, status, errors))
  },
)
