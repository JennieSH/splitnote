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
          <p>{t.clearBody(people, entries)}</p>
          <p role="status">
            {describeLastBackup(t, lastBackup)}
            {sent && (
              <>
                <br />
                {t.checkBackupFile}
              </>
            )}
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button quiet push"
              disabled={people === 0}
              onClick={async () => {
                if (await onExport()) setSent(true)
              }}
            >
              {t.exportFirst}
            </button>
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
