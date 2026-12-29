import { useMessages } from '../i18n'

type UndoToastProps = {
  /** 剛刪除的帳務；null 時不顯示 */
  removed: { id: string; summary: string } | null
  onUndo: () => void
}

export function UndoToast({ removed, onUndo }: UndoToastProps) {
  const t = useMessages()
  return (
    <div className="toast-region" role="status">
      {removed && (
        <div className="toast" key={removed.id}>
          <p>{t.deleted(removed.summary)}</p>
          <button type="button" onClick={onUndo}>
            {t.undo}
          </button>
        </div>
      )}
    </div>
  )
}
