import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from './Icon'

type DataMenuProps = {
  compact: boolean
  canExport: boolean
  onExport: () => void
  onImport: () => void
  onReset: () => void
}

export function DataMenu({
  compact,
  canExport,
  onExport,
  onImport,
  onReset,
}: DataMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      triggerRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const select = (action: () => void) => {
    // 選項會隨選單消失，先把焦點交還給按鈕，對話框關閉後才回得來
    triggerRef.current?.focus()
    setOpen(false)
    action()
  }

  return (
    <div
      className="data-menu"
      ref={rootRef}
      onBlur={(event) => {
        const next = event.relatedTarget
        if (next && !event.currentTarget.contains(next)) setOpen(false)
      }}
    >
      <button
        type="button"
        ref={triggerRef}
        className={compact ? 'icon-button' : 'button ghost'}
        aria-label={compact ? '資料管理' : undefined}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => setOpen((prev) => !prev)}
      >
        {compact ? (
          <Icon name="menu" />
        ) : (
          <>
            資料管理
            <Icon name="chevron" />
          </>
        )}
      </button>
      {open && (
        <ul className="menu-list" id={listId}>
          <li>
            <button
              type="button"
              disabled={!canExport}
              onClick={() => select(onExport)}
            >
              匯出
            </button>
          </li>
          <li>
            <button type="button" onClick={() => select(onImport)}>
              匯入
            </button>
          </li>
          <li className="separated">
            <button
              type="button"
              className="danger-text"
              onClick={() => select(onReset)}
            >
              清除所有資料
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
