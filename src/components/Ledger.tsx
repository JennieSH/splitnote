import type { Entry } from '../backup'
import { focusAfterUpdate } from '../dom'
import { formatDate, formatMoney } from '../format'
import { Icon } from './Icon'

const LEDGER_HEADING_ID = 'ledger-heading'

type LedgerProps = {
  entries: Entry[]
  peopleById: Map<string, string>
  /** 剛刪除、仍可復原的帳務 */
  removedEntry: Entry | null
  onRemove: (id: string) => void
  onUndo: () => void
}

export function Ledger({
  entries,
  peopleById,
  removedEntry,
  onRemove,
  onUndo,
}: LedgerProps) {
  const describe = (entry: Entry) =>
    `${peopleById.get(entry.fromId) ?? '未知'} → ${peopleById.get(entry.toId) ?? '未知'}`
  const summarize = (entry: Entry) =>
    `${entry.note || describe(entry)} ${formatMoney(entry.amount)}`

  return (
    <section className="card" aria-labelledby={LEDGER_HEADING_ID}>
      <div className="card-title">
        <h2 id={LEDGER_HEADING_ID} tabIndex={-1}>
          帳務紀錄
        </h2>
        <span>{entries.length} 筆</span>
      </div>
      {/* 緊接標題，刪除後按一次 Tab 就能復原 */}
      <div className="toast-region" role="status">
        {removedEntry && (
          <div className="toast" key={removedEntry.id}>
            <p>已刪除「{summarize(removedEntry)}」</p>
            <button
              type="button"
              onClick={() => {
                onUndo()
                focusAfterUpdate(LEDGER_HEADING_ID)
              }}
            >
              復原
            </button>
          </div>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="empty">還沒有帳務紀錄，記下第一筆後會顯示在這裡。</p>
      ) : (
        <ul className="rows">
          {entries.map((entry) => (
            <li key={entry.id} className="row">
              <div className="row-main">
                <p className="entry-main">{describe(entry)}</p>
                <p className="entry-sub">
                  {[formatDate(entry.createdAt), entry.note || '無備註']
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <span className="amount">{formatMoney(entry.amount)}</span>
              <button
                type="button"
                className="icon-button"
                aria-label={`刪除「${summarize(entry)}」`}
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
