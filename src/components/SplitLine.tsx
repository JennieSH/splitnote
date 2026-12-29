import type { Person } from '../backup'
import { formatMoney } from '../format'
import { useMessages, type Messages } from '../i18n'
import { splitAmount } from '../split'

const describeSplit = (t: Messages, total: number, count: number) => {
  const shares = splitAmount(total, count)
  const high = shares[0]
  const low = shares[count - 1]
  if (high === low) return t.splitEvenly(count, formatMoney(high))
  const highCount = shares.filter((share) => share === high).length
  return t.splitUnevenly(
    count,
    { count: highCount, share: formatMoney(high) },
    { count: count - highCount, share: formatMoney(low) }
  )
}

const describeOwnShare = (
  t: Messages,
  total: number,
  payerIds: string[],
  payee: Person
) => {
  const own = splitAmount(total, payerIds.length)[payerIds.indexOf(payee.id)]
  return t.ownShare(payee.name, formatMoney(own), formatMoney(total - own))
}

type SplitLineProps = {
  total: number
  payerIds: string[]
  /** 先付錢的人；也在分攤名單內時，會說明自己那份不用給 */
  payee?: Person
}

export function SplitLine({ total, payerIds, payee }: SplitLineProps) {
  const t = useMessages()
  return (
    <p className="split-line">
      {describeSplit(t, total, payerIds.length)}
      {payee && payerIds.includes(payee.id) && (
        <span className="split-note">
          {describeOwnShare(t, total, payerIds, payee)}
        </span>
      )}
    </p>
  )
}
