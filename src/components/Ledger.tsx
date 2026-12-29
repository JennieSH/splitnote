import type { Entry } from '../backup'
import { focusAfterUpdate } from '../dom'
import { formatDate, formatMoney } from '../format'
import { useMessages } from '../i18n'
import { Icon } from './Icon'

const LEDGER_HEADING_ID = 'ledger-heading'

type LedgerProps = {
  entries: Entry[]
  peopleById: Map<string, string>
  /** 剛刪除、仍可復原的帳務 */
  removedEntry: Entry | null
  onEdit: (id: string) => void
  onRemove: (id: string) => void
  onUndo: () => void
}

export function Ledger({
  entries,
  peopleById,
  removedEntry,
  onEdit,
  onRemove,
  onUndo,
}: LedgerProps) {
  const t = useMessages()
  const describe = (entry: Entry) =>
    `${peopleById.get(entry.fromId) ?? t.unknown} → ${peopleById.get(entry.toId) ?? t.unknown}`
  const summarize = (entry: Entry) =>
    `${entry.note || describe(entry)} ${formatMoney(entry.amount)}`

  return (
    <section className="card" aria-labelledby={LEDGER_HEADING_ID}>
      <div className="card-title">
        <h2 id={LEDGER_HEADING_ID} tabIndex={-1}>
          {t.ledger}
        </h2>
        <span>{t.entryCount(entries.length)}</span>
      </div>
      {/* 緊接標題，刪除後按一次 Tab 就能復原 */}
      <div className="toast-region" role="status">
        {removedEntry && (
          <div className="toast" key={removedEntry.id}>
            <p>{t.deleted(summarize(removedEntry))}</p>
            <button
              type="button"
              onClick={() => {
                onUndo()
                focusAfterUpdate(LEDGER_HEADING_ID)
              }}
            >
              {t.undo}
            </button>
          </div>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="empty">{t.noEntries}</p>
      ) : (
        <ul className="rows">
          {entries.map((entry) => (
            <li key={entry.id} className="row">
              <button
                type="button"
                className="entry-button"
                aria-label={t.editEntry(summarize(entry))}
                onClick={() => onEdit(entry.id)}
              >
                <span className="row-main">
                  <span className="entry-main">
                    {describe(entry)} <Icon name="pencil" />
                  </span>
                  <span className="entry-sub">
                    {[formatDate(entry.createdAt), entry.note || t.noNote]
                      .filter(Boolean)
                      .join(' · ')}
                  </span>
                </span>
                <span className="amount">{formatMoney(entry.amount)}</span>
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={t.deleteEntry(summarize(entry))}
                onClick={() => {
                  onRemove(entry.id)
                  focusAfterUpdate(LEDGER_HEADING_ID)
                }}
              >
                <Icon name="trash" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
