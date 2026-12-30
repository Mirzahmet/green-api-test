import type { Notification, NotificationBody } from '@/shared/api/green-api'
import { pollNotifications, type PollNotificationsOptions } from './poll-notifications'

const notification = (receiptId: number): Notification => ({
  receiptId,
  body: { typeWebhook: 'incomingMessageReceived', idMessage: String(receiptId) },
})

const createHarness = (responses: Array<Notification | null | Error>) => {
  const controller = new AbortController()
  const queue = [...responses]
  const receiveNotification = vi.fn(async () => {
    const next = queue.shift()
    if (queue.length === 0) controller.abort()
    if (next instanceof Error) throw next
    return next ?? null
  })
  const deleteNotification = vi.fn(async () => ({ result: true }))
  const options: PollNotificationsOptions = {
    client: { receiveNotification, deleteNotification },
    signal: controller.signal,
    receiveTimeoutSeconds: 5,
    retryBaseDelayMs: 0,
    retryMaxDelayMs: 0,
    onNotification: vi.fn<(body: NotificationBody) => void>(),
    onError: vi.fn(),
    onProcessingError: vi.fn(),
    onRecover: vi.fn(),
  }
  return { controller, options, receiveNotification, deleteNotification }
}

describe('pollNotifications', () => {
  it('handles and deletes every notification', async () => {
    const { options, deleteNotification } = createHarness([
      notification(1),
      null,
      notification(2),
      null,
    ])

    await pollNotifications(options)

    expect(options.onNotification).toHaveBeenCalledTimes(2)
    expect(deleteNotification.mock.calls).toEqual([
      [1, options.signal],
      [2, options.signal],
    ])
  })

  it('keeps polling after a network error and reports recovery', async () => {
    const failure = new TypeError('Failed to fetch')
    const { options } = createHarness([failure, notification(1), null])

    await pollNotifications(options)

    expect(options.onError).toHaveBeenCalledWith(failure)
    expect(options.onRecover).toHaveBeenCalledTimes(1)
    expect(options.onNotification).toHaveBeenCalledTimes(1)
  })

  it('does not stop when a notification cannot be processed', async () => {
    const { options, deleteNotification } = createHarness([notification(1), notification(2), null])
    const processingError = new Error('broken payload')
    vi.mocked(options.onNotification).mockImplementationOnce(() => {
      throw processingError
    })

    await pollNotifications(options)

    expect(options.onProcessingError).toHaveBeenCalledWith(processingError, notification(1).body)
    expect(options.onNotification).toHaveBeenCalledTimes(2)
    expect(deleteNotification).toHaveBeenCalledTimes(2)
  })

  it('stops immediately when aborted', async () => {
    const { controller, options, receiveNotification } = createHarness([null])
    controller.abort()

    await pollNotifications(options)

    expect(receiveNotification).not.toHaveBeenCalled()
  })
})
