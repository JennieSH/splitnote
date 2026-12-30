import type { BackupData, BackupFile } from '../backup'
import { formatDateTime, formatDay, latestDate } from '../dateGroups'
import { useMessages } from '../i18n'
import { Dialog } from './Dialog'

type RestoreDialogProps = {
  fileName: string
  backup: BackupFile
  current: BackupData
  onConfirm: () => void
  onClose: () => void
}

/** 取代資料前，並排顯示目前與備份檔的內容 */
export function RestoreDialog({
  fileName,
  backup,
  current,
  onConfirm,
  onClose,
}: RestoreDialogProps) {
  const t = useMessages()
  const now = new Date()
  const latest = ({ entries }: BackupData) =>
    entries.length === 0 ? t.noEntry : formatDay(t, latestDate(entries), now)
  const rows = [
    [t.people, current.people.length, backup.people.length],
    [t.ledger, current.entries.length, backup.entries.length],
    [t.latestEntry, latest(current), latest(backup)],
  ]
  return (
    <Dialog title={t.importTitle} onClose={onClose}>
      {(close) => (
        <>
          <p>{fileName}</p>
          <p className="hint">
            {t.backedUpAt(
              backup.exportedAt
                ? formatDateTime(t, backup.exportedAt, now)
                : t.unknownDate
            )}
          </p>
          <table className="compare">
            <thead>
              <tr>
                <td />
                <th scope="col">{t.importCurrent}</th>
                <th scope="col">{t.importBackup}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([label, before, after]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{before}</td>
                  <td>{after}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="dialog-list">
            <li>{t.importReplaces}</li>
            {backup.settings && <li>{t.importSettings}</li>}
            <li>{t.cannotUndo}</li>
          </ul>
          <div className="dialog-actions">
            <button
              type="button"
              className="button ghost"
              data-autofocus
              onClick={() => close()}
            >
              {t.cancel}
            </button>
            <button
              type="button"
              className="button primary"
              onClick={onConfirm}
            >
              {t.confirmImport}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}
