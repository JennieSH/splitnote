import type { Entry, Person } from './backup'

export type Settlement = { fromId: string; toId: string; amount: number }

// 以「分」為單位計算，避免小數誤差
export const toCents = (value: number) => Math.round(value * 100)
export const fromCents = (value: number) => value / 100

/** 每個人的淨額（分）：正數為可收回，負數為需支付。 */
export const calculateBalances = (
  people: Person[],
  entries: Entry[]
): Map<string, number> => {
  const map = new Map<string, number>()
  people.forEach((person) => map.set(person.id, 0))
  entries.forEach((entry) => {
    const amount = toCents(entry.amount)
    map.set(entry.fromId, (map.get(entry.fromId) ?? 0) - amount)
    map.set(entry.toId, (map.get(entry.toId) ?? 0) + amount)
  })
  return map
}

/** 由金額最大的欠款人與收款人開始配對，算出結清所需的轉帳（分）。 */
export const calculateSettlements = (
  balancesCents: Map<string, number>
): Settlement[] => {
  const creditors = [] as { id: string; amount: number }[]
  const debtors = [] as { id: string; amount: number }[]

  balancesCents.forEach((amount, id) => {
    if (amount > 0) creditors.push({ id, amount })
    if (amount < 0) debtors.push({ id, amount: -amount })
  })

  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const results: Settlement[] = []
  let i = 0
  let j = 0

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i]
    const creditor = creditors[j]
    const transfer = Math.min(debtor.amount, creditor.amount)

    if (transfer > 0) {
      results.push({
        fromId: debtor.id,
        toId: creditor.id,
        amount: transfer,
      })
    }

    debtor.amount -= transfer
    creditor.amount -= transfer

    if (debtor.amount === 0) i += 1
    if (creditor.amount === 0) j += 1
  }

  return results
}
