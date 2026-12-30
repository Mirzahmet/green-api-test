import { toast } from 'sonner'
import { useChatStore } from '@/entities/chat'
import { useMessageStore, type Message } from '@/entities/message'
import { useGreenApiClient } from '@/entities/session'
import { getGreenApiErrorMessage } from '@/shared/api/green-api'
import { createLocalId } from '@/shared/lib/id'

export const useSendMessage = (chatId: string) => {
  const client = useGreenApiClient()
  const addMessage = useMessageStore((state) => state.addMessage)
  const confirmMessage = useMessageStore((state) => state.confirmMessage)
  const setMessageStatus = useMessageStore((state) => state.setMessageStatus)
  const touchChat = useChatStore((state) => state.touchChat)

  const deliver = async (localId: string, text: string) => {
    try {
      const { idMessage } = await client.sendMessage({ chatId, message: text })
      confirmMessage(chatId, localId, idMessage)
    } catch (error) {
      setMessageStatus(chatId, localId, 'failed')
      toast.error('Сообщение не отправлено', { description: getGreenApiErrorMessage(error) })
    }
  }

  const send = (rawText: string) => {
    const text = rawText.trim()
    if (!text) return
    const timestamp = Date.now()
    const localId = createLocalId()
    addMessage({
      id: localId,
      chatId,
      text,
      direction: 'outgoing',
      status: 'pending',
      timestamp,
    })
    touchChat(chatId, timestamp)
    void deliver(localId, text)
  }

  const retry = (message: Message) => {
    if (message.status !== 'failed') return
    setMessageStatus(chatId, message.id, 'pending')
    void deliver(message.id, message.text)
  }

  return { send, retry }
}
