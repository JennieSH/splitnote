import { describe, expect, it } from 'vitest'
import type { Entry } from './backup'
import { serializeCsv } from './csv'
import { MESSAGES } from './i18n'

const people = [
  { id: 'a', name: '小明' },
  { id: 'b', name: 'Ben' },
]

const createEntry = (changes: Partial<Entry> = {}): Entry => ({
  id: '1',
  fromId: 'b',
  toId: 'a',
  amount: 450,
  note: '火鍋',
  // 以本地時間建立，測試結果不受時區影響
  createdAt: new Date(2026, 0, 5, 0, 30).toISOString(),
  ...changes,
})

/** 只取資料列，不含標題 */
const rowFor = (changes: Partial<Entry>) =>
  serializeCsv({ people, entries: [createEntry(changes)] }, MESSAGES.zh)
    .split('\r\n')
    .slice(1)
    .join('\r\n')

describe('serializeCsv', () => {
  it('starts with a BOM and writes one row per entry', () => {
    const entries = [createEntry(), createEntry({ id: '2', amount: 33.34 })]
    expect(serializeCsv({ people, entries }, MESSAGES.zh)).toBe(
      '\uFEFF日期,誰要給,給誰,金額,備註\r\n' +
        '2026-01-05,Ben,小明,450,火鍋\r\n' +
        '2026-01-05,Ben,小明,33.34,火鍋\r\n'
    )
  })

  it('uses headers in the current language', () => {
    expect(serializeCsv({ people, entries: [] }, MESSAGES.en)).toBe(
      '\uFEFFDate,Who owes,Owed to,Amount,Note\r\n'
    )
  })

  it.each([
    ['commas', 'a,b', '"a,b"'],
    ['quotes', 'say "hi"', '"say ""hi"""'],
    ['line breaks', 'a\nb', '"a\nb"'],
  ])('quotes notes with %s', (_, note, expected) => {
    expect(rowFor({ note })).toBe(`2026-01-05,Ben,小明,450,${expected}\r\n`)
  })

  it.each(['=1+1', '+1', '-1', '@SUM(A1)', ' =1+1', '＝1+1'])(
    'keeps formula-like text as text: %s',
    (note) => {
      expect(rowFor({ note })).toBe(`2026-01-05,Ben,小明,450,'${note}\r\n`)
    }
  )

  it('escapes formula-like names too', () => {
    const csv = serializeCsv(
      {
        people: [people[0], { id: 'b', name: '=A1' }],
        entries: [createEntry()],
      },
      MESSAGES.zh
    )
    expect(csv).toContain(",'=A1,小明,")
  })

  it('leaves the date empty when it is invalid', () => {
    expect(rowFor({ createdAt: 'bad' })).toBe(',Ben,小明,450,火鍋\r\n')
  })
})

describe('payments in CSV', () => {
  it('keeps columns that add up and explains the payment in the note', () => {
    expect(rowFor({ kind: 'payment', note: '' })).toBe(
      '2026-01-05,Ben,小明,450,小明已付給Ben\r\n'
    )
    expect(rowFor({ kind: 'payment', note: '轉帳' })).toBe(
      '2026-01-05,Ben,小明,450,小明已付給Ben · 轉帳\r\n'
    )
  })
})
