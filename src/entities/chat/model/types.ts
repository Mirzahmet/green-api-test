export interface Chat {
  id: string
  name?: string
  username?: string
  phone?: string
  unreadCount: number
  lastActivityAt: number
}

export interface ChatInput {
  id: string
  name?: string
  username?: string
  phone?: string
}
