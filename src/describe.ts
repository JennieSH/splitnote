import type { Entry } from './backup'
import { formatMoney } from './format'
import type { Messages } from './i18n'

/** 付款紀錄的方向與欠款相反：收款人記在 fromId，付款人記在 toId。 */
export const describeEntry = (
  t: Messages,
  peopleById: Map<string, string>,
  entry: Entry
) => {
  const from = peopleById.get(entry.fromId) ?? t.unknown
  const to = peopleById.get(entry.toId) ?? t.unknown
  return entry.kind === 'payment' ? t.paid(to, from) : `${from} → ${to}`
}

export const summarizeEntry = (
  t: Messages,
  peopleById: Map<string, string>,
  entry: Entry
) =>
  `${entry.note || describeEntry(t, peopleById, entry)} ${formatMoney(entry.amount)}`
