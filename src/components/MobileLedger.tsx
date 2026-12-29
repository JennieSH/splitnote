import { getAvatarColors } from '../avatarColors'
import type { Entry, Person } from '../backup'
import { formatDay, groupByDate } from '../dateGroups'
import { describeEntry, summarizeEntry } from '../describe'
import { formatMoney } from '../format'
import { useMessages } from '../i18n'
import { Avatar } from './Avatar'
import { Icon } from './Icon'

type MobileLedgerProps = {
  entries: Entry[]
  people: Person[]
  peopleById: Map<string, string>
  onEdit: (id: string) => void
}

/** 手機版：依日期分組，點一筆即可修改或刪除 */
export function MobileLedger({
  entries,
  people,
  peopleById,
  onEdit,
}: MobileLedgerProps) {
  const t = useMessages()
  const colors = getAvatarColors(people)
  const now = new Date()

  if (entries.length === 0) {
    return (
      <section className="card">
        <h2 className="section-title">{t.ledger}</h2>
        <p className="empty">{t.noEntries}</p>
      </section>
    )
  }

  return (
    <>
      <div className="page-title">
        <h2>{t.ledger}</h2>
        <span>{t.entryCount(entries.length)}</span>
      </div>
      {groupByDate(entries).map((group) => (
        <section key={group.entries[0].id} className="day-group">
          <h3>{formatDay(t, group.date, now)}</h3>
          <ul className="card rows">
            {group.entries.map((entry) => {
              // 頭像顯示要付錢（或已付錢）的人
              const actorId =
                entry.kind === 'payment' ? entry.toId : entry.fromId
              return (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="ledger-row"
                    aria-label={t.editEntry(
                      summarizeEntry(t, peopleById, entry)
                    )}
                    onClick={() => onEdit(entry.id)}
                  >
                    <Avatar
                      name={peopleById.get(actorId) ?? t.unknown}
                      color={colors.get(actorId)}
                    />
                    <span className="row-main">
                      {describeEntry(t, peopleById, entry)}
                      {entry.note && (
                        <span className="entry-sub">{entry.note}</span>
                      )}
                    </span>
                    <span
                      className={`amount ${entry.kind === 'payment' ? 'pos' : ''}`}
                    >
                      {formatMoney(entry.amount)}
                    </span>
                    <Icon name="next" />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </>
  )
}
