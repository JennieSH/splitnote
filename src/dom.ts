import type { KeyboardEvent } from 'react'

export const TRANSFERS_HEADING_ID = 'transfers-heading'
export const PEOPLE_HEADING_ID = 'people-heading'

/** 輸入法組字中。Safari 確認選字時 isComposing 已是 false，需靠 keyCode 229 判斷。 */
export const isImeKey = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229

/** 避免以 Enter 確認選字時送出表單。 */
export const blockImeSubmit = (event: KeyboardEvent) => {
  if (event.key === 'Enter' && isImeKey(event)) event.preventDefault()
}

/** 原本聚焦的按鈕會隨畫面更新消失時，於更新後把焦點移到指定元素。 */
export const focusAfterUpdate = (id: string) => {
  requestAnimationFrame(() =>
    document.getElementById(id)?.focus({ preventScroll: true })
  )
}
