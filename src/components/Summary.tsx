import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { TRANSFERS_HEADING_ID } from '../dom'
import { formatMoney } from '../format'
import { useMessages } from '../i18n'
import { Avatar } from './Avatar'

export type SettlementItem = { fromId: string; toId: string; amount: number }

type SettlementsProps = {
  settlements: SettlementItem[]
  peopleById: Map<string, string>
  hasEntries: boolean
  onMarkPaid: (item: SettlementItem) => void
}

export function Settlements({
  settlements,
  peopleById,
  hasEntries,
  onMarkPaid,
}: SettlementsProps) {
  const t = useMessages()
  return (
    <section className="card highlight">
      <div className="card-title">
        <h2 id={TRANSFERS_HEADING_ID} tabIndex={-1}>
          {t.transfers}
        </h2>
        {settlements.length > 0 && (
          <span>{t.transferCount(settlements.length)}</span>
        )}
      </div>
      {settlements.length === 0 ? (
        <p className="empty">{hasEntries ? t.allSettled : t.transfersEmpty}</p>
      ) : (
        <ul className="rows">
          {settlements.map((item, index) => (
            <li key={`${item.fromId}-${item.toId}-${index}`} className="row">
              <span className="row-main">
                {peopleById.get(item.fromId) ?? t.unknown} →{' '}
                {peopleById.get(item.toId) ?? t.unknown}
                <span className="amount large">{formatMoney(item.amount)}</span>
              </span>
              <button
                type="button"
                className="button ghost"
                onClick={() => onMarkPaid(item)}
              >
                {t.markPaid}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

type BalanceListProps = {
  balances: { person: Person; amount: number }[]
}

export function BalanceList({ balances }: BalanceListProps) {
  const t = useMessages()
  if (balances.length === 0) {
    return <p className="empty">{t.balancesEmpty}</p>
  }
  const colors = getAvatarColors(balances.map(({ person }) => person))
  return (
    <ul className="rows">
      {balances.map(({ person, amount }) => {
        const positive = amount > 0
        return (
          <li key={person.id} className="row">
            <Avatar name={person.name} color={colors.get(person.id)} />
            <span className="row-main">{person.name}</span>
            <span className={`amount ${positive ? 'pos' : ''}`}>
              {amount === 0
                ? t.settled
                : (positive ? t.getsBack : t.owes)(
                    formatMoney(Math.abs(amount))
                  )}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
