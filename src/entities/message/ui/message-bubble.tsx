import type { ReactNode } from 'react'
import { AlertCircle, Check, Clock } from 'lucide-react'
import { formatTime } from '@/shared/lib/date'
import { cn } from '@/shared/lib/utils'
import type { Message, MessageStatus } from '../model/types'

interface MessageBubbleProps {
  message: Message
  action?: ReactNode
}

const STATUS_ICON: Record<MessageStatus, ReactNode> = {
  pending: <Clock className="size-3" aria-label="Отправляется" />,
  sent: <Check className="size-3" aria-label="Отправлено" />,
  failed: <AlertCircle className="size-3 text-destructive" aria-label="Не отправлено" />,
  received: null,
}

export const MessageBubble = ({ message, action }: MessageBubbleProps) => {
  const isOutgoing = message.direction === 'outgoing'

  return (
    <div className={cn('flex items-end gap-2', isOutgoing ? 'justify-end' : 'justify-start')}>
      {action}
      <div
        className={cn(
          'max-w-[min(75%,36rem)] rounded-2xl px-3 py-2 text-sm shadow-xs',
          isOutgoing
            ? 'rounded-br-md bg-bubble-outgoing text-bubble-outgoing-foreground'
            : 'rounded-bl-md bg-bubble-incoming text-bubble-incoming-foreground',
          message.status === 'failed' && 'opacity-80',
        )}
      >
        <p className="break-words whitespace-pre-wrap">{message.text}</p>
        <div
          className={cn(
            'mt-1 flex items-center justify-end gap-1 text-[11px] leading-none',
            isOutgoing ? 'text-bubble-outgoing-foreground/75' : 'text-muted-foreground',
          )}
        >
          <time dateTime={new Date(message.timestamp).toISOString()}>
            {formatTime(message.timestamp)}
          </time>
          {isOutgoing && STATUS_ICON[message.status]}
        </div>
      </div>
    </div>
  )
}
