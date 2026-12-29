import { useEffect, useRef, useState } from 'react'

/** unknown：尚未查到，或瀏覽器不支援查詢 */
export type PersistenceStatus = 'granted' | 'denied' | 'unknown'

/** 請瀏覽器在空間不足時不要自動清掉資料；是否允許由瀏覽器決定。 */
export const usePersistence = () => {
  const [status, setStatus] = useState<PersistenceStatus>('unknown')
  const requested = useRef(false)

  const update = (result: Promise<boolean> | undefined) => {
    result
      ?.then((granted) => setStatus(granted ? 'granted' : 'denied'))
      // 申請失敗不影響記帳
      .catch(() => {})
  }

  useEffect(() => update(navigator.storage?.persisted?.()), [])

  return {
    persistence: status,
    /** 在使用者存下資料時呼叫。Firefox 會跳出詢問，所以每次開啟最多申請一次。 */
    requestPersistence: () => {
      if (requested.current || status === 'granted') return
      requested.current = true
      update(navigator.storage?.persist?.())
    },
  }
}
