import { describe, expect, it } from 'vitest'
import {
  BackupError,
  parseBackup,
  serializeBackup,
  type BackupData,
} from './backup'

const data: BackupData = {
  people: [
    { id: 'a', name: '小明' },
    { id: 'b', name: 'Ben "B"' },
  ],
  entries: [
    {
      id: '1',
      fromId: 'b',
      toId: 'a',
      amount: 33.34,
      note: '晚餐, 火鍋',
      createdAt: '2026-01-01T00:00:00.000Z',
    },
  ],
}

const [person] = data.people
const [entry] = data.entries

/** 以有效的備份為底，換掉部分內容 */
const backupWith = (changes: Record<string, unknown>) =>
  JSON.stringify({ ...JSON.parse(serializeBackup(data)), ...changes })

const errorCode = (raw: string) => {
  try {
    parseBackup(raw)
  } catch (error) {
    if (error instanceof BackupError) return error.code
    throw error
  }
  return null
}

describe('backup', () => {
  it('restores exactly what was exported', () => {
    expect(parseBackup(serializeBackup(data))).toEqual(data)
  })

  it('restores payments', () => {
    const withPayment: BackupData = {
      ...data,
      entries: [{ ...entry, kind: 'payment' }],
    }
    expect(parseBackup(serializeBackup(withPayment))).toEqual(withPayment)
  })

  it('restores an empty backup', () => {
    const empty = { people: [], entries: [] }
    expect(parseBackup(serializeBackup(empty))).toEqual(empty)
  })

  // 改動這兩個值會讓使用者既有的備份無法匯入
  it('keeps the format identifier and version', () => {
    expect(JSON.parse(serializeBackup(data))).toMatchObject({
      app: 'splitnote',
      version: 1,
    })
  })

  it.each(['', 'not json', '{"app":'])('rejects invalid JSON: %j', (raw) => {
    expect(errorCode(raw)).toBe('invalidJson')
  })

  it.each(['null', '[]', '"text"', '{}', backupWith({ app: 'other' })])(
    'rejects files that are not backups: %s',
    (raw) => {
      expect(errorCode(raw)).toBe('notBackup')
    }
  )

  it('rejects unknown versions', () => {
    expect(errorCode(backupWith({ version: 2 }))).toBe('unsupportedVersion')
  })

  it.each([
    ['missing people', { people: undefined }],
    ['entries that are not a list', { entries: {} }],
    ['a blank name', { people: [person, { id: 'b', name: ' ' }] }],
    ['an empty id', { people: [person, { id: '', name: 'Ben' }] }],
    ['duplicate people', { people: [person, person] }],
    ['duplicate entries', { entries: [entry, entry] }],
    ['a negative amount', { entries: [{ ...entry, amount: -1 }] }],
    ['a text amount', { entries: [{ ...entry, amount: '100' }] }],
    ['an unknown kind', { entries: [{ ...entry, kind: 'other' }] }],
    ['a missing note', { entries: [{ ...entry, note: undefined }] }],
  ])('rejects %s', (_, changes) => {
    expect(errorCode(backupWith(changes))).toBe('corrupted')
  })

  it('rejects entries for people who are not included', () => {
    expect(errorCode(backupWith({ people: [person] }))).toBe('orphanedEntry')
  })
})
