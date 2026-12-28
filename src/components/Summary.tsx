import type { ReactNode } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { formatMoney } from '../format'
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
  return (
    <section className="card highlight">
      <div className="card-title">
        <h2>建議轉帳</h2>
        {settlements.length > 0 && (
          <span>{settlements.length} 筆轉帳即可結清</span>
        )}
      </div>
      {settlements.length === 0 ? (
        <p className="empty">
          {hasEntries ? '所有人已結清。' : '記下帳務後，這裡會算出誰該付給誰。'}
        </p>
      ) : (
        <ul className="rows">
          {settlements.map((item, index) => (
            <li key={`${item.fromId}-${item.toId}-${index}`} className="row">
              <span className="row-main">
                {peopleById.get(item.fromId) ?? '未知'} →{' '}
                {peopleById.get(item.toId) ?? '未知'}
              </span>
              <span className="amount large">
                {formatMoney(item.amount)}
              </span>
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
  if (balances.length === 0) {
    return <p className="empty">新增人員後即可看到淨額。</p>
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
                ? '結清'
                : `${positive ? '可收回' : '需支付'} ${formatMoney(Math.abs(amount))}`}
            </span>
          </li>
        )
      })}
    </ul>
  )
}
