const timeFormatter = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' })
const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: '2-digit', month: '2-digit' })

const isSameDay = (left: Date, right: Date) =>
  left.getFullYear() === right.getFullYear() &&
  left.getMonth() === right.getMonth() &&
  left.getDate() === right.getDate()

export const formatTime = (timestamp: number) => timeFormatter.format(timestamp)

export const formatShortDate = (timestamp: number, now: Date = new Date()) =>
  isSameDay(new Date(timestamp), now) ? formatTime(timestamp) : dateFormatter.format(timestamp)
