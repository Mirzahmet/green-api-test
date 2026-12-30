import { isAbortError, type GreenApiClient, type NotificationBody } from '@/shared/api/green-api'
import { delay, exponentialBackoff } from '@/shared/lib/async'

export interface PollNotificationsOptions {
  client: Pick<GreenApiClient, 'receiveNotification' | 'deleteNotification'>
  signal: AbortSignal
  receiveTimeoutSeconds: number
  retryBaseDelayMs: number
  retryMaxDelayMs: number
  onNotification: (body: NotificationBody) => void | Promise<void>
  onError?: (error: unknown) => void
  onProcessingError?: (error: unknown, body: NotificationBody) => void
  onRecover?: () => void
}

const processSafely = async (options: PollNotificationsOptions, body: NotificationBody) => {
  try {
    await options.onNotification(body)
  } catch (error) {
    options.onProcessingError?.(error, body)
  }
}

export const pollNotifications = async (options: PollNotificationsOptions) => {
  const { client, signal } = options
  let failedAttempts = 0

  while (!signal.aborted) {
    try {
      const notification = await client.receiveNotification(options.receiveTimeoutSeconds, signal)
      if (failedAttempts > 0) {
        failedAttempts = 0
        options.onRecover?.()
      }
      if (!notification) continue
      await processSafely(options, notification.body)
      await client.deleteNotification(notification.receiptId, signal)
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return
      failedAttempts += 1
      options.onError?.(error)
      try {
        await delay(
          exponentialBackoff(failedAttempts, options.retryBaseDelayMs, options.retryMaxDelayMs),
          signal,
        )
      } catch {
        return
      }
    }
  }
}
