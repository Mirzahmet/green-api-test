import { GreenApiError } from './errors'
import type {
  CheckAccountResponse,
  DeleteNotificationResponse,
  GetStateInstanceResponse,
  GreenApiCredentials,
  Notification,
  SendMessageRequest,
  SendMessageResponse,
} from './types'

type HttpMethod = 'GET' | 'POST' | 'DELETE'

interface RequestOptions {
  httpMethod: HttpMethod
  path?: string[]
  query?: Record<string, string | number>
  body?: unknown
  signal?: AbortSignal
}

export interface GreenApiClient {
  getStateInstance(signal?: AbortSignal): Promise<GetStateInstanceResponse>
  sendMessage(request: SendMessageRequest, signal?: AbortSignal): Promise<SendMessageResponse>
  checkAccount(phoneNumber: string, signal?: AbortSignal): Promise<CheckAccountResponse>
  receiveNotification(receiveTimeout: number, signal?: AbortSignal): Promise<Notification | null>
  deleteNotification(receiptId: number, signal?: AbortSignal): Promise<DeleteNotificationResponse>
}

const trimTrailingSlashes = (value: string) => value.replace(/\/+$/, '')

const parseJson = (text: string): unknown => {
  if (!text.trim()) return null
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

const isNotification = (value: unknown): value is Notification => {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Partial<Notification>
  return (
    typeof candidate.receiptId === 'number' &&
    typeof candidate.body === 'object' &&
    candidate.body !== null
  )
}

export const createGreenApiClient = (
  credentials: GreenApiCredentials,
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): GreenApiClient => {
  const baseUrl = trimTrailingSlashes(credentials.apiUrl.trim())

  const buildUrl = (method: string, path: string[], query: RequestOptions['query']) => {
    const segments = [
      `waInstance${encodeURIComponent(credentials.idInstance)}`,
      method,
      encodeURIComponent(credentials.apiTokenInstance),
      ...path.map(encodeURIComponent),
    ]
    const url = new URL(`${baseUrl}/${segments.join('/')}`)
    Object.entries(query ?? {}).forEach(([key, value]) => url.searchParams.set(key, String(value)))
    return url
  }

  const request = async (method: string, options: RequestOptions): Promise<unknown> => {
    const hasBody = options.body !== undefined
    const response = await fetchImpl(buildUrl(method, options.path ?? [], options.query), {
      method: options.httpMethod,
      signal: options.signal,
      headers: hasBody ? { 'Content-Type': 'application/json' } : undefined,
      body: hasBody ? JSON.stringify(options.body) : undefined,
    })
    const text = await response.text()
    if (!response.ok) throw new GreenApiError(response.status, text.trim())
    return parseJson(text)
  }

  const requireBody = async <T>(method: string, options: RequestOptions): Promise<T> => {
    const body = await request(method, options)
    if (body === null || typeof body !== 'object') {
      throw new GreenApiError(502, `Unexpected response from ${method}`)
    }
    return body as T
  }

  return {
    getStateInstance: (signal) =>
      requireBody<GetStateInstanceResponse>('getStateInstance', { httpMethod: 'GET', signal }),

    sendMessage: (payload, signal) =>
      requireBody<SendMessageResponse>('sendMessage', {
        httpMethod: 'POST',
        body: payload,
        signal,
      }),

    checkAccount: (phoneNumber, signal) =>
      requireBody<CheckAccountResponse>('checkAccount', {
        httpMethod: 'POST',
        body: { phoneNumber: Number(phoneNumber) },
        signal,
      }),

    async receiveNotification(receiveTimeout, signal) {
      const body = await request('receiveNotification', {
        httpMethod: 'GET',
        query: { receiveTimeout },
        signal,
      })
      return isNotification(body) ? body : null
    },

    async deleteNotification(receiptId, signal) {
      const body = await request('deleteNotification', {
        httpMethod: 'DELETE',
        path: [String(receiptId)],
        signal,
      })
      return (body as DeleteNotificationResponse | null) ?? { result: false }
    },
  }
}
