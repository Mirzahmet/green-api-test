import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { Chat, ChatInput } from './types'

interface ChatState {
  chats: Record<string, Chat>
  activeChatId: string | null
  upsertChat: (input: ChatInput) => void
  touchChat: (id: string, timestamp: number) => void
  incrementUnread: (id: string) => void
  openChat: (id: string) => void
  closeChat: () => void
  reset: () => void
}

const pickDefined = (input: ChatInput): Partial<Chat> =>
  Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined))

const patchChat = (
  chats: Record<string, Chat>,
  id: string,
  patch: (chat: Chat) => Partial<Chat>,
): Record<string, Chat> => {
  const chat = chats[id]
  return chat ? { ...chats, [id]: { ...chat, ...patch(chat) } } : chats
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      chats: {},
      activeChatId: null,

      upsertChat: (input) =>
        set(({ chats }) => {
          const existing = chats[input.id]
          const chat: Chat = existing
            ? { ...existing, ...pickDefined(input) }
            : { unreadCount: 0, lastActivityAt: Date.now(), ...pickDefined(input), id: input.id }
          return { chats: { ...chats, [input.id]: chat } }
        }),

      touchChat: (id, timestamp) =>
        set(({ chats }) => ({
          chats: patchChat(chats, id, (chat) => ({
            lastActivityAt: Math.max(chat.lastActivityAt, timestamp),
          })),
        })),

      incrementUnread: (id) =>
        set(({ chats }) => ({
          chats: patchChat(chats, id, (chat) => ({ unreadCount: chat.unreadCount + 1 })),
        })),

      openChat: (id) =>
        set(({ chats }) => ({
          activeChatId: id,
          chats: patchChat(chats, id, () => ({ unreadCount: 0 })),
        })),

      closeChat: () => set({ activeChatId: null }),

      reset: () => set({ chats: {}, activeChatId: null }),
    }),
    {
      name: 'green-api-chat/chats',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ chats, activeChatId }) => ({ chats, activeChatId }),
    },
  ),
)

export const useActiveChat = () =>
  useChatStore((state) => (state.activeChatId ? state.chats[state.activeChatId] : undefined))
