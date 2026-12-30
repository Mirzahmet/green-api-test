import { useLayoutEffect, useRef } from 'react'
import { MessageBubble, useChatMessages } from '@/entities/message'
import { RetryMessageButton } from '@/features/send-message'

interface MessageListProps {
  chatId: string
}

export const MessageList = ({ chatId }: MessageListProps) => {
  const messages = useChatMessages(chatId)
  const bottomRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <p className="rounded-full bg-background/70 px-4 py-1.5 text-sm text-muted-foreground">
          Сообщений пока нет — напишите первым
        </p>
      </div>
    )
  }

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Сообщения"
      className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-4 md:px-8"
    >
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
          action={message.status === 'failed' && <RetryMessageButton message={message} />}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  )
}
