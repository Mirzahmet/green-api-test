import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Message, MessageStatus } from './types'

type MessagesByChat = Record<string, Message[]>

interface MessageState {
  byChat: MessagesByChat
  addMessage: (message: Message) => boolean
  confirmMessage: (chatId: string, localId: string, id: string) => void
  setMessageStatus: (chatId: string, id: string, status: MessageStatus) => void
  reset: () => void
}

const EMPTY_MESSAGES: Message[] = []

const insertSorted = (messages: Message[], message: Message) => {
  const index = messages.findLastIndex((item) => item.timestamp <= message.timestamp)
  return [...messages.slice(0, index + 1), message, ...messages.slice(index + 1)]
}

const updateChat = (
  byChat: MessagesByChat,
  chatId: string,
  update: (messages: Message[]) => Message[],
): MessagesByChat => ({ ...byChat, [chatId]: update(byChat[chatId] ?? EMPTY_MESSAGES) })

export const useMessageStore = create<MessageState>()(
  persist(
    (set, get) => ({
      byChat: {},

      addMessage: (message) => {
        const existing = get().byChat[message.chatId] ?? EMPTY_MESSAGES
        if (existing.some((item) => item.id === message.id)) return false
        set(({ byChat }) => ({
          byChat: updateChat(byChat, message.chatId, (messages) => insertSorted(messages, message)),
        }))
        return true
      },

      confirmMessage: (chatId, localId, id) =>
        set(({ byChat }) => ({
          byChat: updateChat(byChat, chatId, (messages) =>
            messages.some((item) => item.id === id)
              ? messages.filter((item) => item.id !== localId)
              : messages.map((item) =>
                  item.id === localId ? { ...item, id, status: 'sent' } : item,
                ),
          ),
        })),

      setMessageStatus: (chatId, id, status) =>
        set(({ byChat }) => ({
          byChat: updateChat(byChat, chatId, (messages) =>
            messages.map((item) => (item.id === id ? { ...item, status } : item)),
          ),
        })),

      reset: () => set({ byChat: {} }),
    }),
    {
      name: 'green-api-chat/messages',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ byChat }) => ({ byChat }),
    },
  ),
)

export const useChatMessages = (chatId: string) =>
  useMessageStore((state) => state.byChat[chatId] ?? EMPTY_MESSAGES)

export const useLastMessage = (chatId: string) =>
  useMessageStore((state) => state.byChat[chatId]?.at(-1))
