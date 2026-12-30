import { useState } from 'react'
import { useSessionStore } from '@/entities/session'
import {
  createGreenApiClient,
  getGreenApiErrorMessage,
  type GreenApiCredentials,
  type InstanceState,
} from '@/shared/api/green-api'

const STATE_MESSAGES: Partial<Record<InstanceState, string>> = {
  notAuthorized: 'Инстанс не авторизован в Telegram. Авторизуйте его в личном кабинете GREEN-API',
  pendingPassword: 'Инстанс ожидает ввода пароля Telegram в личном кабинете GREEN-API',
  blocked: 'Аккаунт заблокирован',
  suspended: 'Инстанс приостановлен',
  starting: 'Инстанс запускается, повторите попытку через минуту',
  sleepMode: 'Инстанс в спящем режиме',
}

export const useSignIn = () => {
  const signIn = useSessionStore((state) => state.signIn)
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (credentials: GreenApiCredentials) => {
    setIsPending(true)
    setError(null)
    try {
      const { stateInstance } = await createGreenApiClient(credentials).getStateInstance()
      if (stateInstance !== 'authorized') {
        setError(STATE_MESSAGES[stateInstance] ?? `Инстанс недоступен: ${stateInstance}`)
        return
      }
      signIn(credentials)
    } catch (submitError) {
      setError(getGreenApiErrorMessage(submitError))
    } finally {
      setIsPending(false)
    }
  }

  return { submit, isPending, error }
}
