import { formatPhone, isValidPhone, normalizePhone } from './phone'

describe('normalizePhone', () => {
  it.each([
    ['+7 (700) 123-45-67', '77001234567'],
    ['8 700 123 45 67', '77001234567'],
    ['77001234567', '77001234567'],
    ['+44 20 7946 0958', '442079460958'],
  ])('normalizes %s to %s', (input, expected) => {
    expect(normalizePhone(input)).toBe(expected)
  })
})

describe('isValidPhone', () => {
  it.each(['+7 700 123 45 67', '+44 20 7946 0958', '+375 29 123-45-67'])('accepts %s', (input) => {
    expect(isValidPhone(input)).toBe(true)
  })

  it.each(['', '12345', '+1 234 567 890 123 456'])('rejects %s', (input) => {
    expect(isValidPhone(input)).toBe(false)
  })
})

describe('formatPhone', () => {
  it('formats +7 numbers', () => {
    expect(formatPhone('77001234567')).toBe('+7 700 123-45-67')
  })

  it('falls back to plus-prefixed digits', () => {
    expect(formatPhone('442079460958')).toBe('+442079460958')
  })
})
