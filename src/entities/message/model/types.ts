export type MessageDirection = 'incoming' | 'outgoing'

export type MessageStatus = 'pending' | 'sent' | 'failed' | 'received'

export interface Message {
  id: string
  chatId: string
  text: string
  direction: MessageDirection
  status: MessageStatus
  timestamp: number
}
