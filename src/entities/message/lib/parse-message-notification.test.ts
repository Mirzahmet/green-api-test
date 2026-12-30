import type { NotificationBody } from '@/shared/api/green-api'
import { parseMessageNotification } from './parse-message-notification'

const incomingText: NotificationBody = {
  typeWebhook: 'incomingMessageReceived',
  idMessage: 'msg-1',
  timestamp: 1_700_000_000,
  senderData: {
    chatId: '10000000',
    chatName: 'Иван',
    senderName: 'Иван',
    senderPhoneNumber: 77001234567,
  },
  messageData: { typeMessage: 'textMessage', textMessageData: { textMessage: 'Привет' } },
}

describe('parseMessageNotification', () => {
  it('maps incoming text messages', () => {
    expect(parseMessageNotification(incomingText)).toEqual({
      message: {
        id: 'msg-1',
        chatId: '10000000',
        text: 'Привет',
        direction: 'incoming',
        status: 'received',
        timestamp: 1_700_000_000_000,
      },
      chatName: 'Иван',
      phone: '77001234567',
    })
  })

  it('maps extended text messages', () => {
    const parsed = parseMessageNotification({
      ...incomingText,
      messageData: {
        typeMessage: 'extendedTextMessage',
        extendedTextMessageData: { text: 'https://green-api.com' },
      },
    })
    expect(parsed?.message.text).toBe('https://green-api.com')
  })

  it.each(['outgoingMessageReceived', 'outgoingAPIMessageReceived'])(
    'maps %s as outgoing without taking the sender phone',
    (typeWebhook) => {
      const parsed = parseMessageNotification({ ...incomingText, typeWebhook })
      expect(parsed?.message.direction).toBe('outgoing')
      expect(parsed?.message.status).toBe('sent')
      expect(parsed?.phone).toBeUndefined()
    },
  )

  it('ignores non-text messages', () => {
    expect(
      parseMessageNotification({ ...incomingText, messageData: { typeMessage: 'imageMessage' } }),
    ).toBeNull()
  })

  it('ignores non-message webhooks', () => {
    expect(parseMessageNotification({ typeWebhook: 'stateInstanceChanged' })).toBeNull()
  })

  it('ignores malformed payloads', () => {
    expect(parseMessageNotification({ ...incomingText, senderData: undefined })).toBeNull()
  })
})
