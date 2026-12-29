import { describe, expect, it } from 'vitest'
import type { Entry } from './backup'
import { needsBackupReminder } from './backupReminder'

const DAY = 24 * 60 * 60 * 1000
const now = Date.parse('2026-06-30T12:00:00.000Z')
const daysAgo = (days: number) => now - days * DAY

const entry = (createdAt: string): Entry => ({
  id: createdAt,
  fromId: 'a',
  toId: 'b',
  amount: 1,
  note: '',
  createdAt,
})
const recorded = (days: number) => entry(new Date(daysAgo(days)).toISOString())
const never = { lastBackup: null, dismissed: null }

describe('needsBackupReminder', () => {
  it('reminds only after more than 30 days without a backup', () => {
    const check = (days: number) =>
      needsBackupReminder(
        [recorded(90)],
        { lastBackup: daysAgo(days), dismissed: null },
        now
      )
    expect(check(30)).toBe(false)
    expect(check(30.01)).toBe(true)
  })

  it('counts from the earliest entry when there is no backup yet', () => {
    expect(needsBackupReminder([recorded(1), recorded(31)], never, now)).toBe(
      true
    )
    expect(needsBackupReminder([recorded(1), recorded(30)], never, now)).toBe(
      false
    )
  })

  it('comes back 14 days after it is dismissed', () => {
    const check = (days: number) =>
      needsBackupReminder(
        [recorded(90)],
        { lastBackup: daysAgo(60), dismissed: daysAgo(days) },
        now
      )
    expect(check(13.99)).toBe(false)
    expect(check(14)).toBe(true)
  })

  it('stays hidden when there is nothing to back up', () => {
    const old = { lastBackup: daysAgo(90), dismissed: null }
    expect(needsBackupReminder([], old, now)).toBe(false)
    expect(needsBackupReminder([entry('invalid')], never, now)).toBe(false)
  })
})
