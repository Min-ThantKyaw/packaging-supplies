import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import { fetchMe, logout, meQueryKey, type AuthUser } from '../../api/auth'
import {
  clearToken,
  getToken,
  isApiError,
  subscribeToToken,
} from '../../api/client'

export type SessionStatus = 'loading' | 'authenticated' | 'anonymous' | 'error'

export type Session = {
  token: string | null
  user: AuthUser | null
  status: SessionStatus
  refetch: () => void
}

/** Reactive token presence; updates on sign-in, sign-out and 401s. */
export function useAuthToken(): string | null {
  return useSyncExternalStore(subscribeToToken, getToken, () => null)
}

/**
 * The signed-in user, hydrated from `GET /me` whenever a token exists. A dead
 * token is cleared by the API client, which turns the session anonymous and
 * lets the route guards decide whether a redirect is needed.
 */
export function useSession(): Session {
  const token = useAuthToken()
  const queryClient = useQueryClient()

  const query = useQuery({
    queryKey: meQueryKey,
    queryFn: fetchMe,
    enabled: token !== null,
    staleTime: 5 * 60_000,
    retry: (failureCount, error) =>
      !(isApiError(error) && error.status === 401) && failureCount < 1,
  })

  // Drop the cached user when the token disappears, whether that came from
  // sign-out, a 401, or another tab.
  useEffect(() => {
    if (!token) {
      queryClient.removeQueries({ queryKey: meQueryKey })
    }
  }, [token, queryClient])

  const user = token ? (query.data ?? null) : null

  let status: SessionStatus

  if (!token) {
    status = 'anonymous'
  } else if (user) {
    status = 'authenticated'
  } else if (query.isError) {
    status = 'error'
  } else {
    status = 'loading'
  }

  return {
    token,
    user,
    status,
    refetch: () => {
      void query.refetch()
    },
  }
}

/**
 * Returns to the storefront, clears the local session, then revokes the token
 * server-side (best effort). Navigation comes first so `RequireAuth` cannot
 * race the route change and bounce the visitor to login, and the token is
 * captured before clearing so the revoke still reaches the API.
 */
export function useSignOut() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const token = getToken()

      try {
        await navigate('/', { replace: true })
      } finally {
        clearToken()
        queryClient.clear()
      }

      if (!token) {
        return
      }

      try {
        await logout(token)
      } catch {
        // The token may already be dead; the local session is already gone.
      }
    },
  })
}
