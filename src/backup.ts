import { backupFileName, saveFile } from './download'
import type { Preferences } from './preferences'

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
  /** 還款紀錄：fromId 是收款人、toId 是付款人，用來抵銷原本的欠款 */
  kind?: 'payment'
}

export type BackupData = {
  people: Person[]
  entries: Entry[]
}

export type BackupFile = BackupData & {
  /** 舊備份檔沒有設定，為 null */
  settings: Preferences | null
  /** 日期無效時為 null */
  exportedAt: Date | null
}

const APP_ID = 'splitnote'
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
  typeof value.createdAt === 'string' &&
  (value.kind === undefined || value.kind === 'payment')

const isPreferences = (value: unknown): value is Preferences =>
  isRecord(value) &&
  (value.language === null ||
    value.language === 'zh' ||
    value.language === 'en') &&
  (value.theme === null || value.theme === 'light' || value.theme === 'dark')

const hasUniqueIds = (items: { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length

export const serializeBackup = (
  { people, entries }: BackupData,
  { language, theme }: Preferences
) =>
  JSON.stringify(
    {
      app: APP_ID,
      version: VERSION,
      exportedAt: new Date().toISOString(),
      settings: { language, theme },
      people,
      entries,
    },
    null,
    2
  )

/** 解析備份檔；內容不合法時丟出 BackupError，由畫面依語言顯示訊息。 */
export const parseBackup = (raw: string): BackupFile => {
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

  const { people, entries, settings } = data
  if (
    !Array.isArray(people) ||
    !Array.isArray(entries) ||
    !people.every(isPerson) ||
    !entries.every(isEntry) ||
    (settings !== undefined && !isPreferences(settings)) ||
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

  const exportedAt = new Date(String(data.exportedAt))
  return {
    people,
    entries,
    settings: settings ?? null,
    exportedAt: Number.isNaN(exportedAt.getTime()) ? null : exportedAt,
  }
}

/** 使用者取消分享時回傳 false */
export const saveBackup = (data: BackupData, settings: Preferences) =>
  saveFile(
    new File([serializeBackup(data, settings)], backupFileName(new Date()), {
      type: 'text/plain',
    })
  )
