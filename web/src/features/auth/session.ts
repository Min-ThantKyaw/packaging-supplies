import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { useNavigate } from 'react-router'
import { logout, me, meQueryKey } from '../../api/auth'
import { clearToken, getToken, subscribeToToken } from '../../api/client'

export function useAuthToken(): string | null {
  return useSyncExternalStore(subscribeToToken, getToken, () => null)
}

export function useSession() {
  const token = useAuthToken()
  const query = useQuery({
    queryKey: meQueryKey,
    queryFn: me,
    enabled: Boolean(token),
    retry: false,
    staleTime: 5 * 60_000,
  })

  if (!token) {
    return { status: 'anonymous' as const, user: null, refetch: query.refetch }
  }

  if (query.isLoading) {
    return { status: 'loading' as const, user: null, refetch: query.refetch }
  }

  if (query.isError) {
    return { status: 'error' as const, user: null, refetch: query.refetch }
  }

  return { status: 'authenticated' as const, user: query.data ?? null, refetch: query.refetch }
}

export function useSignOut() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      clearToken()
      queryClient.clear()
      navigate('/login', { replace: true })
    },
  })
}
