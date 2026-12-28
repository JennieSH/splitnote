export type Person = {
  id: string
  name: string
}

export type Entry = {
  id: string
  fromId: string
  toId: string
  amount: number
  note: string
  createdAt: string
}

export type BackupData = {
  people: Person[]
  entries: Entry[]
}

// 沿用改名前的代號，更改會無法匯入舊備份
const APP_ID = 'family-note'
const VERSION = 1

export type BackupErrorCode =
  | 'invalidJson'
  | 'notBackup'
  | 'unsupportedVersion'
  | 'corrupted'
  | 'orphanedEntry'

export class BackupError extends Error {
  readonly code: BackupErrorCode

  constructor(code: BackupErrorCode) {
    super(code)
    this.code = code
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isId = (value: unknown): value is string =>
  typeof value === 'string' && value !== ''

const isPerson = (value: unknown): value is Person =>
  isRecord(value) &&
  isId(value.id) &&
  typeof value.name === 'string' &&
  value.name.trim() !== ''

const isEntry = (value: unknown): value is Entry =>
  isRecord(value) &&
  isId(value.id) &&
  isId(value.fromId) &&
  isId(value.toId) &&
  typeof value.amount === 'number' &&
  Number.isFinite(value.amount) &&
  value.amount >= 0 &&
  typeof value.note === 'string' &&
  typeof value.createdAt === 'string'

const hasUniqueIds = (items: { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length

export const serializeBackup = ({ people, entries }: BackupData) =>
  JSON.stringify(
    {
      app: APP_ID,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      people,
      entries,
    },
    null,
    2
  )

/** 解析備份檔；內容不合法時丟出 BackupError，由畫面依語言顯示訊息。 */
export const parseBackup = (raw: string): BackupData => {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    throw new BackupError('invalidJson')
  }

  if (!isRecord(data) || data.app !== APP_ID) {
    throw new BackupError('notBackup')
  }
  if (data.version !== VERSION) {
    throw new BackupError('unsupportedVersion')
  }

  const { people, entries } = data
  if (
    !Array.isArray(people) ||
    !Array.isArray(entries) ||
    !people.every(isPerson) ||
    !entries.every(isEntry) ||
    !hasUniqueIds(people) ||
    !hasUniqueIds(entries)
  ) {
    throw new BackupError('corrupted')
  }

  const personIds = new Set(people.map((person) => person.id))
  if (
    !entries.every(
      (entry) => personIds.has(entry.fromId) && personIds.has(entry.toId)
    )
  ) {
    throw new BackupError('orphanedEntry')
  }

  return { people, entries }
}

export const downloadBackup = (data: BackupData) => {
  const now = new Date()
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')
  const url = URL.createObjectURL(
    new Blob([serializeBackup(data)], { type: 'application/json' })
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `splitnote-${date}.json`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
