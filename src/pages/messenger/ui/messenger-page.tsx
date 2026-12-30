import { useChatStore } from '@/entities/chat'
import { useNotificationPolling } from '@/features/receive-messages'
import { useSignOut } from '@/features/sign-out'
import { cn } from '@/shared/lib/utils'
import { ChatSidebar } from '@/widgets/chat-sidebar'
import { ChatWindow } from '@/widgets/chat-window'

export const MessengerPage = () => {
  const signOut = useSignOut()
  const connectionStatus = useNotificationPolling({ onUnauthorized: signOut })
  const hasActiveChat = useChatStore((state) => state.activeChatId !== null)

  return (
    <main className="flex h-full overflow-hidden">
      <ChatSidebar
        connectionStatus={connectionStatus}
        className={cn('w-full border-r md:flex md:w-80 lg:w-96', hasActiveChat && 'hidden')}
      />
      <ChatWindow className={cn('flex-1 md:flex', !hasActiveChat && 'hidden')} />
    </main>
  )
}
