import { describe, expect, it } from 'vitest'
import type { Entry } from './backup'
import {
  formatDateTime,
  formatDay,
  groupByDate,
  latestDate,
} from './dateGroups'
import { MESSAGES } from './i18n'

const entry = (id: string, createdAt: string): Entry => ({
  id,
  fromId: 'a',
  toId: 'b',
  amount: 1,
  note: '',
  createdAt,
})
const at = (...parts: [number, number, number, number, number]) =>
  new Date(...parts).toISOString()
const ids = (entries: Entry[]) =>
  groupByDate(entries).map((group) => group.entries.map((item) => item.id))

describe('groupByDate', () => {
  it('groups entries from the same local day and keeps their order', () => {
    expect(
      ids([
        entry('1', at(2026, 0, 2, 23, 59)),
        entry('2', at(2026, 0, 2, 0, 1)),
        entry('3', at(2026, 0, 1, 23, 59)),
      ])
    ).toEqual([['1', '2'], ['3']])
  })

  it('never reorders entries that are out of date order', () => {
    expect(
      ids([
        entry('1', at(2026, 0, 2, 9, 0)),
        entry('2', at(2026, 0, 1, 9, 0)),
        entry('3', at(2026, 0, 2, 9, 0)),
      ])
    ).toEqual([['1'], ['2'], ['3']])
  })

  it('keeps entries with an invalid date', () => {
    expect(ids([entry('1', 'nope'), entry('2', '')])).toEqual([['1', '2']])
    expect(ids([])).toEqual([])
  })
})

describe('latestDate', () => {
  it('finds the latest valid date in any order', () => {
    const latest = at(2026, 0, 3, 0, 0)
    expect(
      latestDate([
        entry('1', at(2026, 0, 2, 0, 0)),
        entry('2', latest),
        entry('3', 'invalid'),
      ])
    ).toEqual(new Date(latest))
    expect(latestDate([])).toBe(null)
    expect(latestDate([entry('1', 'invalid')])).toBe(null)
  })
})

describe('formatDay', () => {
  const now = new Date(2026, 0, 1, 0, 30)
  const format = (date: Date | null) => formatDay(MESSAGES.en, date, now)

  it('names today and yesterday, across a year boundary', () => {
    expect(format(new Date(2026, 0, 1, 23, 0))).toBe('Today')
    expect(format(new Date(2025, 11, 31, 1, 0))).toBe('Yesterday')
  })

  it('adds the time', () => {
    expect(formatDateTime(MESSAGES.en, new Date(2025, 11, 31, 9, 5), now)).toBe(
      'Yesterday 9:05'
    )
  })

  it('adds the year only when it differs', () => {
    expect(format(new Date(2026, 4, 9))).toBe('5/9')
    expect(format(new Date(2025, 11, 30))).toBe('2025/12/30')
    expect(format(null)).toBe('No date')
  })
})
