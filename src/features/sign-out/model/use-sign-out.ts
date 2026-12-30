import { useChatStore } from '@/entities/chat'
import { useMessageStore } from '@/entities/message'
import { useSessionStore } from '@/entities/session'

export const signOut = () => {
  useChatStore.getState().reset()
  useMessageStore.getState().reset()
  useSessionStore.getState().signOut()
}

export const useSignOut = () => signOut
