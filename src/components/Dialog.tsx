import {
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { flushSync } from 'react-dom'
import { useMessages } from '../i18n'
import { useIsMobile } from '../useIsMobile'
import { Icon } from './Icon'

/** 播完關閉動畫後，先執行 after 再關閉。 */
type Close = (after?: () => void) => void

type DialogProps = {
  title: string
  titleId?: string
  /** confirm：桌面版置中，手機版為底部面板；full：手機版全螢幕頁面 */
  variant?: 'confirm' | 'full'
  /** 在標題旁顯示關閉按鈕；full 一律顯示 */
  closable?: boolean
  /** 按 Esc、點外面、往下拖或按關閉按鈕時詢問；回傳 false 則不關閉 */
  shouldClose?: () => boolean
  onClose: () => void
  children: ReactNode | ((close: Close) => ReactNode)
}

const DRAG_CLOSE_PX = 90
// 分頁在背景時動畫不會前進，不能無限等待
const CLOSE_TIMEOUT_MS = 400

/** 掛載時以 showModal 開啟；卸載時關閉並把焦點還給開啟前的元素。 */
export function Dialog({
  title,
  titleId,
  variant = 'confirm',
  closable = variant === 'full',
  shouldClose,
  onClose,
  children,
}: DialogProps) {
  const t = useMessages()
  const ref = useRef<HTMLDialogElement>(null)
  const closing = useRef(false)
  const drag = useRef<{ startY: number; offset: number } | null>(null)
  const pressedOutside = useRef(false)
  const generatedId = useId()
  const headingId = titleId ?? generatedId
  const isSheet = useIsMobile() && variant === 'confirm'

  const close: Close = (after) => {
    const dialog = ref.current
    if (!dialog || closing.current) return
    closing.current = true
    dialog.dataset.closing = ''
    const animations = dialog
      .getAnimations()
      .map((animation) => animation.finished)
    // 立即更新畫面，after 裡安排的焦點移動才不會早於面板關閉
    const finish = () =>
      flushSync(() => {
        after?.()
        onClose()
      })
    if (animations.length === 0) {
      finish()
      return
    }
    void Promise.race([
      Promise.allSettled(animations),
      new Promise((resolve) => setTimeout(resolve, CLOSE_TIMEOUT_MS)),
    ]).then(finish)
  }

  const dismiss = () => {
    if (!shouldClose || shouldClose()) {
      close()
      return
    }
    ref.current?.style.removeProperty('transform')
  }

  const notifyClose = useEffectEvent(onClose)
  const notifyDismiss = useEffectEvent(dismiss)

  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    // close 事件是非同步的，StrictMode 重新掛載後可能已再次開啟
    const handleClose = () => {
      if (!dialog.open) notifyClose()
    }
    const handleCancel = (event: Event) => {
      if (event.target !== dialog) return
      event.preventDefault()
      notifyDismiss()
    }
    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('cancel', handleCancel)
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('cancel', handleCancel)
      dialog.close()
    }
  }, [])

  // 鍵盤不會縮小版面高度，需自行把面板往上移，按鈕才不會被蓋住
  useLayoutEffect(() => {
    const viewport = window.visualViewport
    if (!isSheet || !viewport) return
    const update = () => {
      // 雙指放大時高度也會變小，與鍵盤無關
      const covered =
        viewport.scale === 1
          ? document.documentElement.clientHeight -
            viewport.height -
            viewport.offsetTop
          : 0
      ref.current?.style.setProperty(
        '--keyboard',
        `${Math.max(0, Math.round(covered))}px`
      )
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [isSheet])

  const isOutside = (event: { target: EventTarget; clientY: number }) => {
    const dialog = ref.current
    return (
      dialog !== null &&
      event.target === dialog &&
      event.clientY < dialog.getBoundingClientRect().top
    )
  }

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if ((event.target as Element).closest('button')) return
    drag.current = { startY: event.clientY, offset: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !ref.current) return
    drag.current.offset = Math.max(0, event.clientY - drag.current.startY)
    ref.current.style.transform = `translateY(${drag.current.offset}px)`
  }

  const endDrag = (cancelled: boolean) => {
    const offset = drag.current?.offset ?? 0
    drag.current = null
    if (!cancelled && offset > DRAG_CLOSE_PX) dismiss()
    else ref.current?.style.removeProperty('transform')
  }

  return (
    <dialog
      ref={ref}
      className={`dialog ${isSheet ? 'sheet' : variant}`}
      aria-labelledby={headingId}
      onPointerDown={(event) => {
        pressedOutside.current = isSheet && isOutside(event)
      }}
      onClick={(event) => {
        if (pressedOutside.current && isOutside(event)) dismiss()
        pressedOutside.current = false
      }}
    >
      <div
        className="dialog-head"
        {...(isSheet && {
          onPointerDown: startDrag,
          onPointerMove: moveDrag,
          onPointerUp: () => endDrag(false),
          onPointerCancel: () => endDrag(true),
        })}
      >
        <h2 id={headingId} tabIndex={-1}>
          {title}
        </h2>
        {closable && (
          <button
            type="button"
            className="icon-button"
            aria-label={t.close}
            onClick={dismiss}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {typeof children === 'function' ? children(close) : children}
    </dialog>
  )
}
