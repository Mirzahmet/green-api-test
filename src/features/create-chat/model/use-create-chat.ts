import { useState } from 'react'
import { useChatStore } from '@/entities/chat'
import { useGreenApiClient } from '@/entities/session'
import { getGreenApiErrorMessage } from '@/shared/api/green-api'
import { isValidPhone, normalizePhone } from '@/shared/lib/phone'

export const useCreateChat = () => {
  const client = useGreenApiClient()
  const upsertChat = useChatStore((state) => state.upsertChat)
  const openChat = useChatStore((state) => state.openChat)
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const resetError = () => setError(null)

  const createChat = async (rawPhone: string): Promise<boolean> => {
    if (!isValidPhone(rawPhone)) {
      setError('Введите номер в международном формате, например +7 700 123-45-67')
      return false
    }
    const phone = normalizePhone(rawPhone)
    setIsPending(true)
    setError(null)
    try {
      const account = await client.checkAccount(phone)
      if (!account.exist || !account.chatId) {
        setError('Аккаунт Telegram с этим номером не найден')
        return false
      }
      upsertChat({ id: account.chatId, phone, username: account.username || undefined })
      openChat(account.chatId)
      return true
    } catch (createError) {
      setError(getGreenApiErrorMessage(createError))
      return false
    } finally {
      setIsPending(false)
    }
  }

  return { createChat, isPending, error, resetError }
}
