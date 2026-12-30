import { useMessageStore } from './message-store'
import type { Message } from './types'

const createMessage = (overrides: Partial<Message>): Message => ({
  id: 'id',
  chatId: 'chat',
  text: 'text',
  direction: 'incoming',
  status: 'received',
  timestamp: 1_000,
  ...overrides,
})

const messagesOf = (chatId = 'chat') => useMessageStore.getState().byChat[chatId] ?? []

describe('message store', () => {
  beforeEach(() => useMessageStore.getState().reset())

  it('keeps messages ordered by timestamp', () => {
    const { addMessage } = useMessageStore.getState()
    addMessage(createMessage({ id: 'b', timestamp: 2_000 }))
    addMessage(createMessage({ id: 'c', timestamp: 3_000 }))
    addMessage(createMessage({ id: 'a', timestamp: 1_000 }))

    expect(messagesOf().map(({ id }) => id)).toEqual(['a', 'b', 'c'])
  })

  it('ignores duplicates by id', () => {
    const { addMessage } = useMessageStore.getState()

    expect(addMessage(createMessage({ id: 'a' }))).toBe(true)
    expect(addMessage(createMessage({ id: 'a' }))).toBe(false)
    expect(messagesOf()).toHaveLength(1)
  })

  it('confirms a pending message with the server id', () => {
    const { addMessage, confirmMessage } = useMessageStore.getState()
    addMessage(createMessage({ id: 'local-1', direction: 'outgoing', status: 'pending' }))

    confirmMessage('chat', 'local-1', 'server-1')

    expect(messagesOf()).toEqual([
      expect.objectContaining({ id: 'server-1', status: 'sent', direction: 'outgoing' }),
    ])
  })

  it('drops the pending copy when the notification arrived before the send response', () => {
    const { addMessage, confirmMessage } = useMessageStore.getState()
    addMessage(createMessage({ id: 'local-1', direction: 'outgoing', status: 'pending' }))
    addMessage(createMessage({ id: 'server-1', direction: 'outgoing', status: 'sent' }))

    confirmMessage('chat', 'local-1', 'server-1')

    expect(messagesOf().map(({ id }) => id)).toEqual(['server-1'])
  })
})
