import { useEffect, useEffectEvent, useState } from 'react'
import { toast } from 'sonner'
import { useGreenApiClient } from '@/entities/session'
import { GreenApiError, getGreenApiErrorMessage } from '@/shared/api/green-api'
import { NOTIFICATION_POLLING } from '@/shared/config'
import { handleNotification } from './handle-notification'
import { pollNotifications } from './poll-notifications'

export type ConnectionStatus = 'online' | 'reconnecting'

interface UseNotificationPollingOptions {
  onUnauthorized: () => void
}

const POLLING_TOAST_ID = 'notification-polling'

export const useNotificationPolling = ({ onUnauthorized }: UseNotificationPollingOptions) => {
  const client = useGreenApiClient()
  const [status, setStatus] = useState<ConnectionStatus>('online')
  const handleUnauthorized = useEffectEvent(onUnauthorized)

  useEffect(() => {
    const controller = new AbortController()

    void pollNotifications({
      client,
      signal: controller.signal,
      ...NOTIFICATION_POLLING,
      onNotification: handleNotification,
      onError: (error) => {
        if (error instanceof GreenApiError && error.isUnauthorized) {
          controller.abort()
          toast.error('Сессия недействительна', { description: getGreenApiErrorMessage(error) })
          handleUnauthorized()
          return
        }
        setStatus('reconnecting')
        toast.error('Не удаётся получить сообщения', {
          id: POLLING_TOAST_ID,
          description: getGreenApiErrorMessage(error),
        })
      },
      onProcessingError: (error, body) => {
        console.error('Failed to process GREEN-API notification', body.typeWebhook, error)
      },
      onRecover: () => {
        setStatus('online')
        toast.dismiss(POLLING_TOAST_ID)
      },
    })

    return () => {
      controller.abort()
      toast.dismiss(POLLING_TOAST_ID)
    }
  }, [client])

  return status
}
