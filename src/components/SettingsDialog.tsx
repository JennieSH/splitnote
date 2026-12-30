import { useId, useState } from 'react'
import { describeLastBackup } from '../dateGroups'
import { useMessages, type Language } from '../i18n'
import type { PersistenceStatus } from '../persistence'
import type { Theme } from '../preferences'
import { Dialog } from './Dialog'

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
  /** 桌面版：外觀和語言已在頁首，只顯示資料管理 */
  dataOnly: boolean
  /** null 代表跟隨系統 */
  theme: Theme | null
  language: Language
  canExport: boolean
  canExportCsv: boolean
  /** 毫秒；null 代表沒有備份過 */
  lastBackup: number | null
  persistence: PersistenceStatus
  onThemeChange: (theme: Theme | null) => void
  onLanguageChange: (language: Language) => void
  /** 使用者取消時回傳 false */
  onExport: () => Promise<boolean>
  onExportCsv: () => void
  onImport: () => void
  onReset: () => void
  onClose: () => void
}

/** 手機版的設定頁，也是桌面版的資料管理視窗 */
export function SettingsDialog({
  dataOnly,
  theme,
  language,
  canExport,
  canExportCsv,
  lastBackup,
  persistence,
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
  const [sent, setSent] = useState(false)
  return (
    <Dialog
      variant={dataOnly ? 'confirm' : 'full'}
      closable
      title={dataOnly ? t.data : t.settings}
      onClose={onClose}
    >
      {!dataOnly && (
        <>
          <Segments
            label={t.appearance}
            value={theme ?? 'system'}
            options={[
              { value: 'system', label: t.themeSystem },
              { value: 'light', label: t.themeLight },
              { value: 'dark', label: t.themeDark },
            ]}
            onChange={(value) =>
              onThemeChange(value === 'system' ? null : value)
            }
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
        </>
      )}
      <section
        className="settings-group"
        aria-labelledby={dataOnly ? undefined : backupId}
      >
        {!dataOnly && <h3 id={backupId}>{t.backupSection}</h3>}
        <p className="settings-warning">
          {t.dataWarning}
          <strong>{t.dataWarningLoss}</strong>
        </p>
        <div className="card settings-card">
          <div className="settings-item">
            <h4>{t.backup}</h4>
            <p className="hint">{describeLastBackup(t, lastBackup)}</p>
            <div className="settings-actions">
              <button
                type="button"
                className="button primary"
                disabled={!canExport}
                onClick={async () => {
                  if (await onExport()) setSent(true)
                }}
              >
                {t.exportData}
              </button>
              <button type="button" className="button ghost" onClick={onImport}>
                {t.importData}
              </button>
            </div>
            <p className="hint" role="status">
              {sent && t.checkBackupFile}
            </p>
          </div>
          <div className="settings-item">
            <div className="settings-head">
              <h4>{t.persistence}</h4>
              <span className={`status ${persistence}`}>
                {t.persistenceStatus[persistence]}
              </span>
            </div>
            <p className="hint">{t.persistenceHint[persistence]}</p>
          </div>
          <div className="settings-item settings-row">
            <div>
              <h4>{t.exportCsv}</h4>
              <p className="hint">{t.csvHint}</p>
            </div>
            <button
              type="button"
              className="button ghost"
              aria-label={t.exportCsv}
              disabled={!canExportCsv}
              onClick={onExportCsv}
            >
              {t.export}
            </button>
          </div>
        </div>
      </section>
      <div className="card settings-card">
        <div className="settings-item settings-row">
          <div>
            <h4>{t.clearData}</h4>
            <p className="hint">{t.clearHint}</p>
          </div>
          <button
            type="button"
            className="button ghost danger-text"
            aria-label={t.clearData}
            onClick={onReset}
          >
            {t.clear}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
