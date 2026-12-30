export const DEFAULT_GREEN_API_URL = 'https://api.green-api.com'

export const NOTIFICATION_POLLING = {
  receiveTimeoutSeconds: 20,
  retryBaseDelayMs: 1_000,
  retryMaxDelayMs: 30_000,
} as const

export const MESSAGE_MAX_LENGTH = 4096
