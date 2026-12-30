import { Avatar, AvatarFallback } from '@/shared/ui/avatar'
import { cn } from '@/shared/lib/utils'
import { getInitials } from '../lib/chat-title'

const PALETTE = [
  'bg-sky-500',
  'bg-violet-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-indigo-500',
]

const pickColor = (seed: string) => {
  const hash = [...seed].reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7)
  return PALETTE[hash % PALETTE.length]
}

interface ChatAvatarProps {
  id: string
  title: string
  className?: string
}

export const ChatAvatar = ({ id, title, className }: ChatAvatarProps) => (
  <Avatar className={cn('size-11', className)}>
    <AvatarFallback className={cn('font-medium text-white', pickColor(id))}>
      {getInitials(title)}
    </AvatarFallback>
  </Avatar>
)
