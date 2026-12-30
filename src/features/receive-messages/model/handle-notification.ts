import { useChatStore } from '@/entities/chat'
import { parseMessageNotification, useMessageStore } from '@/entities/message'
import type { NotificationBody } from '@/shared/api/green-api'

export const handleNotification = (body: NotificationBody) => {
  const parsed = parseMessageNotification(body)
  if (!parsed) return

  const { message, chatName, phone } = parsed
  const chatStore = useChatStore.getState()
  chatStore.upsertChat({ id: message.chatId, name: chatName, phone })

  const isNew = useMessageStore.getState().addMessage(message)
  if (!isNew) return

  chatStore.touchChat(message.chatId, message.timestamp)
  if (message.direction === 'incoming' && useChatStore.getState().activeChatId !== message.chatId) {
    chatStore.incrementUnread(message.chatId)
  }
}
