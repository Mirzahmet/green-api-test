export class GreenApiError extends Error {
  readonly status: number
  readonly details: string

  constructor(status: number, details: string) {
    super(details ? `GREEN-API ${status}: ${details}` : `GREEN-API ${status}`)
    this.name = 'GreenApiError'
    this.status = status
    this.details = details
  }

  get isUnauthorized() {
    return this.status === 401 || this.status === 403
  }
}

export const isAbortError = (error: unknown) =>
  error instanceof DOMException && error.name === 'AbortError'

export const getGreenApiErrorMessage = (error: unknown): string => {
  if (error instanceof GreenApiError) {
    if (error.isUnauthorized) return 'Неверный idInstance или apiTokenInstance'
    if (error.status === 429) return 'Слишком много запросов, попробуйте позже'
    if (error.status === 466) return 'Исчерпан лимит запросов тарифа'
    if (error.status === 469) return 'Мессенджер ограничил частоту запросов, повторите позже'
    if (error.status >= 500) return 'Сервис GREEN-API временно недоступен'
    return error.details || `Ошибка GREEN-API (${error.status})`
  }
  if (error instanceof TypeError) return 'Нет соединения с GREEN-API. Проверьте apiUrl и сеть'
  return 'Неизвестная ошибка'
}
