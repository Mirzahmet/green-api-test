import { useMemo } from 'react'
import { MessagesSquare } from 'lucide-react'
import { ChatListItem, useChatStore, type Chat } from '@/entities/chat'
import { useLastMessage } from '@/entities/message'
import { ScrollArea } from '@/shared/ui/scroll-area'

interface ChatListEntryProps {
  chat: Chat
  isActive: boolean
  onSelect: (id: string) => void
}

const ChatListEntry = ({ chat, isActive, onSelect }: ChatListEntryProps) => {
  const lastMessage = useLastMessage(chat.id)
  const preview = lastMessage
    ? `${lastMessage.direction === 'outgoing' ? 'Вы: ' : ''}${lastMessage.text}`
    : undefined

  return (
    <ChatListItem
      chat={chat}
      preview={preview}
      timestamp={lastMessage?.timestamp}
      isActive={isActive}
      onSelect={onSelect}
    />
  )
}

export const ChatList = () => {
  const chats = useChatStore((state) => state.chats)
  const activeChatId = useChatStore((state) => state.activeChatId)
  const openChat = useChatStore((state) => state.openChat)

  const sortedChats = useMemo(
    () => Object.values(chats).sort((left, right) => right.lastActivityAt - left.lastActivityAt),
    [chats],
  )

  if (sortedChats.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
        <MessagesSquare className="size-10 opacity-60" />
        <p className="text-sm">
          Чатов пока нет.
          <br />
          Создайте новый чат по номеру телефона.
        </p>
      </div>
    )
  }

  return (
    <ScrollArea className="min-h-0 flex-1">
      <nav aria-label="Чаты" className="grid gap-0.5 p-2">
        {sortedChats.map((chat) => (
          <ChatListEntry
            key={chat.id}
            chat={chat}
            isActive={chat.id === activeChatId}
            onSelect={openChat}
          />
        ))}
      </nav>
    </ScrollArea>
  )
}
