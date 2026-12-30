import { useEffect, useState, useSyncExternalStore } from 'react'
import { MESSAGES, type Language } from './i18n'
import type { StorageChange } from './storage'

export type Theme = 'light' | 'dark'

/** null 代表沒有選過：語言依瀏覽器、外觀跟隨系統 */
export type Preferences = { language: Language | null; theme: Theme | null }

const LANGUAGE_KEY = 'splitnote:language'
// 與 index.html 內避免閃爍的程式使用同一個鍵
const THEME_KEY = 'splitnote:theme'

export const preferenceChanges = ({
  language,
  theme,
}: Preferences): StorageChange[] => [
  [LANGUAGE_KEY, language],
  [THEME_KEY, theme],
]

const readLanguage = (): Language | null => {
  const saved = localStorage.getItem(LANGUAGE_KEY)
  return saved === 'zh' || saved === 'en' ? saved : null
}

const detectLanguage = (): Language =>
  navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en'

/** 預設依瀏覽器語言，使用者切換後才記住選擇。 */
export const useLanguage = () => {
  const [saved, setSaved] = useState(readLanguage)
  const language = saved ?? detectLanguage()

  useEffect(() => {
    document.documentElement.lang = MESSAGES[language].htmlLang
    document.title = MESSAGES[language].documentTitle
  }, [language])

  /** null 代表回到瀏覽器的語言 */
  const chooseLanguage = (next: Language | null) => {
    if (next) localStorage.setItem(LANGUAGE_KEY, next)
    else localStorage.removeItem(LANGUAGE_KEY)
    setSaved(next)
  }
  const toggleLanguage = () => chooseLanguage(language === 'zh' ? 'en' : 'zh')

  return { language, savedLanguage: saved, chooseLanguage, toggleLanguage }
}

const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')

const subscribe = (onChange: () => void) => {
  darkQuery.addEventListener('change', onChange)
  return () => darkQuery.removeEventListener('change', onChange)
}

const readTheme = (): Theme | null => {
  const saved = localStorage.getItem(THEME_KEY)
  return saved === 'light' || saved === 'dark' ? saved : null
}

/** 預設跟隨系統；切換到與系統相同的外觀時，會恢復為跟隨系統。 */
export const useTheme = () => {
  const [saved, setSaved] = useState(readTheme)
  const system = useSyncExternalStore<Theme>(subscribe, () =>
    darkQuery.matches ? 'dark' : 'light'
  )
  const theme = saved ?? system

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    // 安裝成 App 後的標題列顏色，與 index.css 的 --page 相同
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#181818' : '#ffffff')
  }, [theme])

  /** null 代表跟隨系統 */
  const chooseTheme = (next: Theme | null) => {
    if (next) localStorage.setItem(THEME_KEY, next)
    else localStorage.removeItem(THEME_KEY)
    setSaved(next)
  }

  const toggleTheme = () => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    chooseTheme(next === system ? null : next)
  }

  return { theme, savedTheme: saved, chooseTheme, toggleTheme }
}
