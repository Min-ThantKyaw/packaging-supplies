import { client } from './client'

export type AuthUser = {
  id: number
  name: string
  email: string
  created_at: string
  updated_at: string
}

export type LoginSession = {
  token: string
  token_type: 'Bearer'
  user: AuthUser
}

type DataEnvelope<T> = {
  data: T
}

export const meQueryKey = ['auth', 'me'] as const

export async function login(values: { email: string; password: string }): Promise<LoginSession> {
  const response = await client.post<DataEnvelope<LoginSession>>('/login', values)
  return response.data.data
}

export async function me(): Promise<AuthUser> {
  const response = await client.get<DataEnvelope<AuthUser>>('/me')
  return response.data.data
}

export async function logout(): Promise<void> {
  await client.post('/logout')
}
