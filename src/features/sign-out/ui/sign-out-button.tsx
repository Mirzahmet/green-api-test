import { LogOut } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useSignOut } from '../model/use-sign-out'

export const SignOutButton = () => {
  const signOut = useSignOut()

  return (
    <Button variant="ghost" size="icon" onClick={signOut} aria-label="Выйти" title="Выйти">
      <LogOut />
    </Button>
  )
}
