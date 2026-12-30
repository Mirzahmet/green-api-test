import { useId, useState, type FormEvent } from 'react'
import { Loader2, SquarePen } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { useCreateChat } from '../model/use-create-chat'

export const CreateChatDialog = () => {
  const inputId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const [phone, setPhone] = useState('')
  const { createChat, isPending, error, resetError } = useCreateChat()

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open)
    if (!open) {
      setPhone('')
      resetError()
    }
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (await createChat(phone)) handleOpenChange(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Новый чат" title="Новый чат">
          <SquarePen />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form noValidate onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Новый чат</DialogTitle>
            <DialogDescription>
              Введите номер телефона получателя, зарегистрированный в Telegram
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={inputId}>Номер телефона</Label>
            <Input
              id={inputId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              autoFocus
              placeholder="+7 700 123-45-67"
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value)
                resetError()
              }}
              disabled={isPending}
              aria-invalid={Boolean(error)}
            />
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isPending || !phone.trim()}>
              {isPending && <Loader2 className="animate-spin" />}
              Создать чат
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
