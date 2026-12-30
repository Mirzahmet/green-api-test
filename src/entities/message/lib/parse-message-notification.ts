import type { MessageData, NotificationBody } from '@/shared/api/green-api'
import type { Message, MessageDirection } from '../model/types'

const DIRECTION_BY_WEBHOOK: Partial<Record<string, MessageDirection>> = {
  incomingMessageReceived: 'incoming',
  outgoingMessageReceived: 'outgoing',
  outgoingAPIMessageReceived: 'outgoing',
}

export interface ParsedMessageNotification {
  message: Message
  chatName?: string
  phone?: string
}

const extractText = (messageData: MessageData | undefined): string | null => {
  switch (messageData?.typeMessage) {
    case 'textMessage':
      return messageData.textMessageData?.textMessage ?? null
    case 'extendedTextMessage':
      return messageData.extendedTextMessageData?.text ?? null
    default:
      return null
  }
}

const toPhone = (value: number | undefined) => (value ? String(value) : undefined)

export const parseMessageNotification = (
  body: NotificationBody,
): ParsedMessageNotification | null => {
  const direction = DIRECTION_BY_WEBHOOK[body.typeWebhook]
  const chatId = body.senderData?.chatId
  const text = extractText(body.messageData)
  if (!direction || !chatId || !body.idMessage || text === null) return null

  return {
    message: {
      id: body.idMessage,
      chatId,
      text,
      direction,
      status: direction === 'incoming' ? 'received' : 'sent',
      timestamp: body.timestamp ? body.timestamp * 1000 : Date.now(),
    },
    chatName: body.senderData?.chatName || body.senderData?.senderName || undefined,
    phone: direction === 'incoming' ? toPhone(body.senderData?.senderPhoneNumber) : undefined,
  }
}
