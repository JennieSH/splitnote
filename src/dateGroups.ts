import type { Entry } from './backup'
import type { Messages } from './i18n'

export type DateGroup = { date: Date | null; entries: Entry[] }

const isSameDay = (a: Date | null, b: Date | null) =>
  a === null || b === null ? a === b : a.toDateString() === b.toDateString()

/** 依本地日期把相鄰的帳務分組，不改變原本的順序；日期無效時為 null。 */
export const groupByDate = (entries: Entry[]): DateGroup[] => {
  const groups: DateGroup[] = []
  for (const entry of entries) {
    const parsed = new Date(entry.createdAt)
    const date = Number.isNaN(parsed.getTime()) ? null : parsed
    const last = groups.at(-1)
    if (last && isSameDay(last.date, date)) last.entries.push(entry)
    else groups.push({ date, entries: [entry] })
  }
  return groups
}

/** 今天、昨天，或「月/日」；不同年份時加上年。 */
export const formatDay = (t: Messages, date: Date | null, now: Date) => {
  if (!date) return t.unknownDate
  const yesterday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - 1
  )
  if (isSameDay(date, now)) return t.today
  if (isSameDay(date, yesterday)) return t.yesterday
  const day = `${date.getMonth() + 1}/${date.getDate()}`
  return date.getFullYear() === now.getFullYear()
    ? day
    : `${date.getFullYear()}/${day}`
}

/** 最新一筆帳務的日期；沒有帳務或日期都無效時為 null。 */
export const latestDate = (entries: Entry[]) => {
  const times = entries
    .map((entry) => Date.parse(entry.createdAt))
    .filter((time) => !Number.isNaN(time))
  return times.length > 0
    ? new Date(times.reduce((a, b) => Math.max(a, b)))
    : null
}

export const formatDateTime = (t: Messages, date: Date, now: Date) => {
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${formatDay(t, date, now)} ${date.getHours()}:${minutes}`
}

/** lastBackup 為毫秒；null 代表沒有備份過 */
export const describeLastBackup = (t: Messages, lastBackup: number | null) =>
  t.lastBackup(
    lastBackup === null
      ? t.neverBackedUp
      : formatDateTime(t, new Date(lastBackup), new Date())
  )
