import { useId } from 'react'
import { useMessages, type Language } from '../i18n'
import type { Theme } from '../preferences'
import { Dialog } from './Dialog'
import { Icon } from './Icon'

type SegmentsProps<T extends string> = {
  label: string
  value: T
  options: { value: T; label: string; lang?: string }[]
  onChange: (value: T) => void
}

function Segments<T extends string>({
  label,
  value,
  options,
  onChange,
}: SegmentsProps<T>) {
  const name = useId()
  return (
    <fieldset className="settings-group">
      <legend>{label}</legend>
      <div className="segments">
        {options.map((option) => (
          <label key={option.value} lang={option.lang}>
            <input
              type="radio"
              name={name}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type SettingsDialogProps = {
  /** null 代表跟隨系統 */
  theme: Theme | null
  language: Language
  canExport: boolean
  canExportCsv: boolean
  onThemeChange: (theme: Theme | null) => void
  onLanguageChange: (language: Language) => void
  onExport: () => void
  onExportCsv: () => void
  onImport: () => void
  onReset: () => void
  onClose: () => void
}

/** 手機版：設定頁 */
export function SettingsDialog({
  theme,
  language,
  canExport,
  canExportCsv,
  onThemeChange,
  onLanguageChange,
  onExport,
  onExportCsv,
  onImport,
  onReset,
  onClose,
}: SettingsDialogProps) {
  const t = useMessages()
  const backupId = useId()
  return (
    <Dialog variant="full" title={t.settings} onClose={onClose}>
      <Segments
        label={t.appearance}
        value={theme ?? 'system'}
        options={[
          { value: 'system', label: t.themeSystem },
          { value: 'light', label: t.themeLight },
          { value: 'dark', label: t.themeDark },
        ]}
        onChange={(value) => onThemeChange(value === 'system' ? null : value)}
      />
      <Segments
        label={t.language}
        value={language}
        options={[
          { value: 'zh', label: '中文', lang: 'zh-Hant' },
          { value: 'en', label: 'English', lang: 'en' },
        ]}
        onChange={onLanguageChange}
      />
      <section className="settings-group" aria-labelledby={backupId}>
        <h3 id={backupId}>{t.backupSection}</h3>
        <ul className="card settings-list">
          <li>
            <button type="button" disabled={!canExport} onClick={onExport}>
              {t.exportData}
              <Icon name="next" />
            </button>
          </li>
          <li>
            <button type="button" onClick={onImport}>
              {t.importData}
              <Icon name="next" />
            </button>
          </li>
          <li>
            <button
              type="button"
              disabled={!canExportCsv}
              onClick={onExportCsv}
            >
              {t.exportCsv}
              <Icon name="next" />
            </button>
          </li>
        </ul>
      </section>
      <div className="card settings-list settings-danger">
        <button type="button" onClick={onReset}>
          {t.clearData}
        </button>
      </div>
    </Dialog>
  )
}
