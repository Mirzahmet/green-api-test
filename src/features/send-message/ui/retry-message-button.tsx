import { RotateCw } from 'lucide-react'
import type { Message } from '@/entities/message'
import { Button } from '@/shared/ui/button'
import { useSendMessage } from '../model/use-send-message'

interface RetryMessageButtonProps {
  message: Message
}

export const RetryMessageButton = ({ message }: RetryMessageButtonProps) => {
  const { retry } = useSendMessage(message.chatId)

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => retry(message)}
      aria-label="Отправить повторно"
      title="Отправить повторно"
      className="size-7 text-destructive"
    >
      <RotateCw />
    </Button>
  )
}
