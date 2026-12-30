import { formatPhone } from '@/shared/lib/phone'
import type { Chat } from '../model/types'

export const getChatTitle = (chat: Chat) =>
  chat.name ?? chat.username ?? (chat.phone ? formatPhone(chat.phone) : chat.id)

export const getChatSubtitle = (chat: Chat) => {
  const parts = [chat.phone && formatPhone(chat.phone), chat.username].filter(Boolean)
  return parts.filter((part) => part !== getChatTitle(chat)).join(' · ')
}

export const getInitials = (title: string) => {
  const words = title
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim()
    .split(/\s+/)
  const initials = words
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join('')
  return initials.toUpperCase() || '#'
}
