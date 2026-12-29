import type { Entry } from './backup'
import { splitAmong } from './split'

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

/** 把一筆改成多人均分：在原位置換成每人一筆，日期不變，其他帳務不受影響。 */
export const splitEntry = (
  entries: Entry[],
  id: string,
  { toId, amount, note }: Omit<EntryChanges, 'fromId'>,
  payerIds: string[],
  createId: () => string
): Entry[] =>
  entries.flatMap((entry) =>
    entry.id === id
      ? splitAmong(amount, payerIds, toId).map((share, index) => ({
          ...entry,
          id: index === 0 ? id : createId(),
          fromId: share.id,
          toId,
          amount: share.amount,
          note,
        }))
      : [entry]
  )
