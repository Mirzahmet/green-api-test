import { selectIsAuthenticated, useSessionStore } from '@/entities/session'
import { MessengerPage } from '@/pages/messenger'
import { SignInPage } from '@/pages/sign-in'
import { Toaster } from '@/shared/ui/sonner'

export const App = () => {
  const isAuthenticated = useSessionStore(selectIsAuthenticated)

  return (
    <>
      {isAuthenticated ? <MessengerPage /> : <SignInPage />}
      <Toaster position="top-right" richColors closeButton />
    </>
  )
}
