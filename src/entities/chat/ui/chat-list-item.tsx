import { formatShortDate } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'
import { Badge } from '@/shared/ui/badge'
import { getChatTitle } from '../lib/chat-title'
import type { Chat } from '../model/types'
import { ChatAvatar } from './chat-avatar'

interface ChatListItemProps {
  chat: Chat
  preview?: string
  timestamp?: number
  isActive: boolean
  onSelect: (id: string) => void
}

export const ChatListItem = ({
  chat,
  preview,
  timestamp,
  isActive,
  onSelect,
}: ChatListItemProps) => {
  const title = getChatTitle(chat)

  return (
    <button
      type="button"
      onClick={() => onSelect(chat.id)}
      aria-current={isActive ? 'true' : undefined}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        isActive ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
      )}
    >
      <ChatAvatar id={chat.id} title={title} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <span className="truncate font-medium">{title}</span>
          {timestamp !== undefined && (
            <span
              className={cn(
                'shrink-0 text-xs',
                isActive ? 'text-primary-foreground/80' : 'text-muted-foreground',
              )}
            >
              {formatShortDate(timestamp)}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'truncate text-sm',
              isActive ? 'text-primary-foreground/80' : 'text-muted-foreground',
            )}
          >
            {preview ?? 'Нет сообщений'}
          </span>
          {chat.unreadCount > 0 && !isActive && (
            <Badge className="h-5 min-w-5 shrink-0 rounded-full px-1.5 tabular-nums">
              {chat.unreadCount}
            </Badge>
          )}
        </div>
      </div>
    </button>
  )
}
