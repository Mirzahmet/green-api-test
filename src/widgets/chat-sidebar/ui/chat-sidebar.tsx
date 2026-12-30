import { selectIdInstance, useSessionStore } from '@/entities/session'
import { CreateChatDialog } from '@/features/create-chat'
import type { ConnectionStatus } from '@/features/receive-messages'
import { SignOutButton } from '@/features/sign-out'
import { cn } from '@/shared/lib/utils'
import { ChatList } from './chat-list'

interface ChatSidebarProps {
  connectionStatus: ConnectionStatus
  className?: string
}

export const ChatSidebar = ({ connectionStatus, className }: ChatSidebarProps) => {
  const idInstance = useSessionStore(selectIdInstance)
  const isOnline = connectionStatus === 'online'

  return (
    <aside className={cn('flex min-h-0 flex-col bg-background', className)}>
      <header className="flex items-center gap-2 border-b px-4 py-3">
        <div className="min-w-0 flex-1">
          <h1 className="text-lg leading-tight font-semibold">Чаты</h1>
          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <span
              className={cn('size-2 rounded-full', isOnline ? 'bg-emerald-500' : 'bg-amber-500')}
              aria-hidden
            />
            {isOnline ? `Инстанс ${idInstance}` : 'Переподключение…'}
          </p>
        </div>
        <CreateChatDialog />
        <SignOutButton />
      </header>
      <ChatList />
    </aside>
  )
}
