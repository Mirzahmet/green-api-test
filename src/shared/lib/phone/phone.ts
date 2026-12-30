const MIN_PHONE_LENGTH = 10
const MAX_PHONE_LENGTH = 15

export const normalizePhone = (input: string): string => {
  const digits = input.replace(/\D/g, '')
  if (digits.length === 11 && digits.startsWith('8')) return `7${digits.slice(1)}`
  return digits
}

export const isValidPhone = (input: string): boolean => {
  const digits = normalizePhone(input)
  return digits.length >= MIN_PHONE_LENGTH && digits.length <= MAX_PHONE_LENGTH
}

export const formatPhone = (digits: string): string => {
  const match = /^7(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(digits)
  if (match) return `+7 ${match[1]} ${match[2]}-${match[3]}-${match[4]}`
  return `+${digits}`
}
