import type { ReactNode } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { formatMoney } from '../format'
import { useMessages } from '../i18n'
import { Avatar } from './Avatar'

type SettlementsProps = {
  settlements: { fromId: string; toId: string; amount: number }[]
  peopleById: Map<string, string>
  hasEntries: boolean
  children?: ReactNode
}

export function Settlements({
  settlements,
  peopleById,
  hasEntries,
  children,
}: SettlementsProps) {
  const t = useMessages()
  return (
    <section className="card highlight">
      <div className="card-title">
        <h2>{t.transfers}</h2>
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
              </span>
              <span className="amount large">{formatMoney(item.amount)}</span>
            </li>
          ))}
        </ul>
      )}
      {children}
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
