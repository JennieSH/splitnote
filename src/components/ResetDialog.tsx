import { useState } from 'react'
import { describeLastBackup } from '../dateGroups'
import { useMessages } from '../i18n'
import { Dialog } from './Dialog'

type ResetDialogProps = {
  people: number
  entries: number
  /** 毫秒；null 代表沒有備份過 */
  lastBackup: number | null
  /** 使用者取消時回傳 false */
  onExport: () => Promise<boolean>
  onConfirm: () => void
  onClose: () => void
}

export function ResetDialog({
  people,
  entries,
  lastBackup,
  onExport,
  onConfirm,
  onClose,
}: ResetDialogProps) {
  const t = useMessages()
  const [sent, setSent] = useState(false)
  return (
    <Dialog title={t.clearTitle} onClose={onClose}>
      {(close) => (
        <>
          <p>{t.clearIntro}</p>
          <ul className="dialog-list">
            {t.clearItems(people, entries).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>{t.cannotUndo}</p>
          <div className="backup-first">
            <div role="status">
              <p>{describeLastBackup(t, lastBackup)}</p>
              {sent && <p className="hint">{t.checkBackupFile}</p>}
            </div>
            <button
              type="button"
              className="button ghost"
              disabled={people === 0}
              onClick={async () => {
                if (await onExport()) setSent(true)
              }}
            >
              {t.exportFirst}
            </button>
          </div>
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
              className="button danger"
              onClick={() => close(onConfirm)}
            >
              {t.clear}
            </button>
          </div>
        </>
      )}
    </Dialog>
  )
}
