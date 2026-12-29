import type { Entry } from './backup'

export type EntryChanges = Pick<Entry, 'fromId' | 'toId' | 'amount' | 'note'>

/** 均分後的金額可能有小數，所以編輯時接受最多兩位；不合法時回傳 null。 */
export const parseEditedAmount = (input: string): number | null => {
  if (!/^\d+(\.\d{1,2})?$/.test(input)) return null
  const value = Number(input)
  return Number.isFinite(value) && value > 0 ? value : null
}

/** 換掉其中一方；選到對方時，兩人互換。 */
export const replaceSide = (
  sides: Pick<Entry, 'fromId' | 'toId'>,
  side: 'fromId' | 'toId',
  id: string
) => {
  const other = side === 'fromId' ? 'toId' : 'fromId'
  return {
    ...sides,
    [side]: id,
    [other]: sides[other] === id ? sides[side] : sides[other],
  }
}

/** 只更新指定的那筆，日期與順序不變。 */
export const updateEntry = (
  entries: Entry[],
  id: string,
  changes: EntryChanges
): Entry[] =>
  entries.map((entry) => (entry.id === id ? { ...entry, ...changes } : entry))
