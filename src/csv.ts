import type { BackupData } from './backup'
import { describeEntry } from './describe'
import { downloadFile, toDateString } from './download'
import type { Messages } from './i18n'

/** 以 = + - @ 等開頭的文字會被試算表當成公式執行，前面加單引號讓它維持文字。 */
const escapeText = (value: string) => {
  const text = /^\s*[=+\-@＝＋－＠]|^[\t\r\n]/.test(value) ? `'${value}` : value
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export const serializeCsv = (
  { people, entries }: BackupData,
  t: Messages
): string => {
  const names = new Map(people.map((person) => [person.id, person.name]))
  const rows = entries.map((entry) => [
    toDateString(new Date(entry.createdAt)),
    escapeText(names.get(entry.fromId) ?? t.unknown),
    escapeText(names.get(entry.toId) ?? t.unknown),
    String(entry.amount),
    // 欄位方向與加總一致，另在備註說明是還款
    escapeText(
      entry.kind === 'payment'
        ? [describeEntry(t, names, entry), entry.note]
            .filter(Boolean)
            .join(' · ')
        : entry.note
    ),
  ])
  // 開頭的 BOM 讓 Excel 以 UTF-8 開啟，中文才不會變亂碼
  return (
    '\uFEFF' +
    [t.csvHeaders, ...rows].map((row) => `${row.join(',')}\r\n`).join('')
  )
}

export const downloadCsv = (data: BackupData, t: Messages) =>
  downloadFile(
    new File(
      [serializeCsv(data, t)],
      `splitnote-${toDateString(new Date())}.csv`,
      { type: 'text/csv;charset=utf-8' }
    )
  )
