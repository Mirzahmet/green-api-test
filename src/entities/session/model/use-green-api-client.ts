import { useMemo } from 'react'
import { createGreenApiClient, type GreenApiClient } from '@/shared/api/green-api'
import { useSessionStore } from './session-store'

export const useGreenApiClient = (): GreenApiClient => {
  const credentials = useSessionStore((state) => state.credentials)
  const client = useMemo(
    () => (credentials ? createGreenApiClient(credentials) : null),
    [credentials],
  )
  if (!client) throw new Error('GREEN-API client requires an authenticated session')
  return client
}
