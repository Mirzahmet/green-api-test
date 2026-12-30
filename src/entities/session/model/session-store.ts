import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { GreenApiCredentials } from '@/shared/api/green-api'

interface SessionState {
  credentials: GreenApiCredentials | null
  signIn: (credentials: GreenApiCredentials) => void
  signOut: () => void
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      credentials: null,
      signIn: (credentials) => set({ credentials }),
      signOut: () => set({ credentials: null }),
    }),
    {
      name: 'green-api-chat/session',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ credentials }) => ({ credentials }),
    },
  ),
)

export const selectIsAuthenticated = (state: SessionState) => state.credentials !== null

export const selectIdInstance = (state: SessionState) => state.credentials?.idInstance ?? null
