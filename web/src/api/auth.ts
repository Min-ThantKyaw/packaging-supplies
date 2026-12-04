import { client } from './client'

export type AuthUser = {
  id: number
  name: string
  email: string
  role: 'customer' | 'admin'
  created_at: string | null
  updated_at: string | null
}

export type AuthSession = {
  token: string
  token_type: 'Bearer'
  user: AuthUser
}

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = {
  name: string
  email: string
  password: string
  password_confirmation: string
}

type SessionEnvelope = { data: AuthSession }
type UserEnvelope = { data: AuthUser }

/** Shared cache key for the signed-in user; `useSession` owns the fetch. */
export const meQueryKey = ['me'] as const

export async function login(payload: LoginPayload): Promise<AuthSession> {
  const { data } = await client.post<SessionEnvelope>('/login', payload)

  return data.data
}

export async function register(payload: RegisterPayload): Promise<AuthSession> {
  const { data } = await client.post<SessionEnvelope>('/register', payload)

  return data.data
}

/**
 * Revokes only the token used for the request. Pass `token` when the caller
 * has already cleared it locally, so sign-out still reaches the server.
 */
export async function logout(token?: string | null): Promise<void> {
  await client.post(
    '/logout',
    undefined,
    token ? { headers: { Authorization: `Bearer ${token}` } } : undefined,
  )
}

export async function fetchMe(): Promise<AuthUser> {
  const { data } = await client.get<UserEnvelope>('/me')

  return data.data
}
