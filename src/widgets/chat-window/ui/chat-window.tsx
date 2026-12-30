import { ArrowLeft, MessageCircle } from 'lucide-react'
import {
  ChatAvatar,
  getChatSubtitle,
  getChatTitle,
  useActiveChat,
  useChatStore,
} from '@/entities/chat'
import { MessageComposer } from '@/features/send-message'
import { cn } from '@/shared/lib/utils'
import { Button } from '@/shared/ui/button'
import { MessageList } from './message-list'

interface ChatWindowProps {
  className?: string
}

export const ChatWindow = ({ className }: ChatWindowProps) => {
  const chat = useActiveChat()
  const closeChat = useChatStore((state) => state.closeChat)

  if (!chat) {
    return (
      <section
        className={cn(
          'flex flex-col items-center justify-center gap-3 bg-chat-background p-6 text-center text-muted-foreground',
          className,
        )}
      >
        <MessageCircle className="size-12 opacity-50" />
        <p className="text-sm">Выберите чат или создайте новый</p>
      </section>
    )
  }

  const title = getChatTitle(chat)
  const subtitle = getChatSubtitle(chat)

  return (
    <section className={cn('flex min-h-0 flex-col bg-chat-background', className)}>
      <header className="flex items-center gap-3 border-b bg-background px-3 py-2.5 md:px-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={closeChat}
          aria-label="Назад к списку чатов"
          className="md:hidden"
        >
          <ArrowLeft />
        </Button>
        <ChatAvatar id={chat.id} title={title} className="size-10" />
        <div className="min-w-0">
          <h2 className="truncate leading-tight font-semibold">{title}</h2>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </header>
      <MessageList chatId={chat.id} />
      <MessageComposer key={chat.id} chatId={chat.id} />
    </section>
  )
}
