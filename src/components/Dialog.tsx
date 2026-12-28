import {
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react'
import { useMessages } from '../i18n'
import { Icon } from './Icon'

type DialogProps = {
  title: string
  titleId?: string
  /** full：手機版全螢幕，含關閉按鈕 */
  variant?: 'confirm' | 'full'
  onClose: () => void
  children: ReactNode
}

/** 掛載時以 showModal 開啟；卸載時關閉並把焦點還給開啟前的元素。 */
export function Dialog({
  title,
  titleId,
  variant = 'confirm',
  onClose,
  children,
}: DialogProps) {
  const t = useMessages()
  const ref = useRef<HTMLDialogElement>(null)
  const generatedId = useId()
  const headingId = titleId ?? generatedId
  const notifyClose = useEffectEvent(onClose)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    // close 事件是非同步的，StrictMode 重新掛載後可能已再次開啟
    const handleClose = () => {
      if (!dialog.open) notifyClose()
    }
    dialog.addEventListener('close', handleClose)
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className={`dialog ${variant}`}
      aria-labelledby={headingId}
    >
      <div className="dialog-head">
        <h2 id={headingId} tabIndex={-1}>
          {title}
        </h2>
        {variant === 'full' && (
          <button
            type="button"
            className="icon-button"
            aria-label={t.close}
            onClick={onClose}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {children}
    </dialog>
  )
}
