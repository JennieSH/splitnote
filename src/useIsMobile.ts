import { useSyncExternalStore } from 'react'

// 與 App.css 的手機版斷點一致
const query = window.matchMedia('(max-width: 719.98px)')

const subscribe = (onChange: () => void) => {
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

export const useIsMobile = () =>
  useSyncExternalStore(subscribe, () => query.matches)
