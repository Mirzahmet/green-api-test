import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { SendHorizontal } from 'lucide-react'
import { MESSAGE_MAX_LENGTH } from '@/shared/config'
import { Button } from '@/shared/ui/button'
import { Textarea } from '@/shared/ui/textarea'
import { useSendMessage } from '../model/use-send-message'

interface MessageComposerProps {
  chatId: string
}

export const MessageComposer = ({ chatId }: MessageComposerProps) => {
  const [text, setText] = useState('')
  const { send } = useSendMessage(chatId)
  const canSend = text.trim().length > 0

  const submit = () => {
    if (!canSend) return
    send(text)
    setText('')
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t bg-background p-3">
      <Textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Сообщение"
        aria-label="Текст сообщения"
        maxLength={MESSAGE_MAX_LENGTH}
        rows={1}
        autoFocus
        className="max-h-40 min-h-10 resize-none rounded-2xl bg-muted px-4 py-2.5 shadow-none"
      />
      <Button
        type="submit"
        size="icon"
        disabled={!canSend}
        aria-label="Отправить"
        className="size-10 shrink-0 rounded-full"
      >
        <SendHorizontal />
      </Button>
    </form>
  )
}
