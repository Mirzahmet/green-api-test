import type { GreenApiCredentials } from '@/shared/api/green-api'

export type CredentialsErrors = Partial<Record<keyof GreenApiCredentials, string>>

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export const normalizeCredentials = (values: GreenApiCredentials): GreenApiCredentials => ({
  apiUrl: values.apiUrl.trim(),
  idInstance: values.idInstance.trim(),
  apiTokenInstance: values.apiTokenInstance.trim(),
})

export const validateCredentials = (values: GreenApiCredentials): CredentialsErrors => {
  const errors: CredentialsErrors = {}
  if (!/^\d+$/.test(values.idInstance)) errors.idInstance = 'idInstance состоит только из цифр'
  if (!values.apiTokenInstance) errors.apiTokenInstance = 'Укажите apiTokenInstance'
  if (!isHttpUrl(values.apiUrl))
    errors.apiUrl = 'Укажите корректный адрес, например https://api.green-api.com'
  return errors
}
