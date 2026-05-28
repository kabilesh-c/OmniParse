import { useState, useEffect, useCallback } from 'react'
import { useQuery } from '@tanstack/react-query'
import { authAPI } from '@/lib/api'
import { getAuthToken, setAuthTokens, clearAuthTokens, isAuthenticated } from '@/lib/auth'
import { User } from '@/types'

interface UseAuthReturn {
  user: User | null
  isLoading: boolean
  error: Error | null
  isAuthenticated: boolean
  logout: () => void
}

export const useAuth = (): UseAuthReturn => {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const { data, isLoading, error } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const response = await authAPI.getMe()
      return response.data.user
    },
    enabled: mounted && isAuthenticated(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  })

  const logout = useCallback(() => {
    clearAuthTokens()
    window.location.href = '/login'
  }, [])

  return {
    user: data || null,
    isLoading,
    error: error as Error | null,
    isAuthenticated: isAuthenticated(),
    logout,
  }
}
