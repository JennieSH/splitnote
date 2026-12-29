import { useMessages } from '../i18n'

type BackupReminderProps = {
  hasBackup: boolean
  onExport: () => void
  onDismiss: () => void
}

/** 首頁的備份提醒 */
export function BackupReminder({
  hasBackup,
  onExport,
  onDismiss,
}: BackupReminderProps) {
  const t = useMessages()
  return (
    <div className="notice backup-reminder">
      <p>{hasBackup ? t.backupOverdue : t.backupMissing}</p>
      <div className="notice-actions">
        <button type="button" className="button quiet" onClick={onDismiss}>
          {t.close}
        </button>
        <button type="button" className="button ghost" onClick={onExport}>
          {t.exportData}
        </button>
      </div>
    </div>
  )
}
