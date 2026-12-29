import { useEffect, useState } from 'react'
import type { Entry } from './backup'

const LAST_BACKUP_KEY = 'splitnote:last-backup'
const DISMISSED_KEY = 'splitnote:backup-reminder-dismissed'
const DAY_MS = 24 * 60 * 60 * 1000
const REMIND_AFTER_DAYS = 30
const REPEAT_AFTER_DAYS = 14

export type BackupStatus = {
  /** 時間皆為毫秒；null 代表沒有備份過、沒有關閉過提醒 */
  lastBackup: number | null
  dismissed: number | null
}

/** 從上次備份算起；沒備份過時，從最早的一筆帳務算起。 */
export const needsBackupReminder = (
  entries: Entry[],
  { lastBackup, dismissed }: BackupStatus,
  now: number
) => {
  if (entries.length === 0) return false
  const since =
    lastBackup ??
    Math.min(
      ...entries
        .map((entry) => Date.parse(entry.createdAt))
        .filter((time) => !Number.isNaN(time))
    )
  if (now - since <= REMIND_AFTER_DAYS * DAY_MS) return false
  return dismissed === null || now - dismissed >= REPEAT_AFTER_DAYS * DAY_MS
}

const readTime = (key: string) => {
  const time = Date.parse(localStorage.getItem(key) ?? '')
  return Number.isNaN(time) ? null : time
}

export const useBackupReminder = (entries: Entry[]) => {
  const [status, setStatus] = useState<BackupStatus>(() => ({
    lastBackup: readTime(LAST_BACKUP_KEY),
    dismissed: readTime(DISMISSED_KEY),
  }))
  const [now, setNow] = useState(Date.now)

  // 安裝成 App 後可能好幾天不會重新載入，切回來時再算一次
  useEffect(() => {
    const update = () => {
      if (document.visibilityState === 'visible') setNow(Date.now())
    }
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [])

  return {
    showReminder: needsBackupReminder(entries, status, now),
    hasBackup: status.lastBackup !== null,
    markBackedUp: () => {
      const time = Date.now()
      localStorage.setItem(LAST_BACKUP_KEY, new Date(time).toISOString())
      localStorage.removeItem(DISMISSED_KEY)
      setStatus({ lastBackup: time, dismissed: null })
    },
    dismissReminder: () => {
      const time = Date.now()
      localStorage.setItem(DISMISSED_KEY, new Date(time).toISOString())
      setStatus((prev) => ({ ...prev, dismissed: time }))
    },
    resetReminder: () => {
      localStorage.removeItem(LAST_BACKUP_KEY)
      localStorage.removeItem(DISMISSED_KEY)
      setStatus({ lastBackup: null, dismissed: null })
    },
  }
}
