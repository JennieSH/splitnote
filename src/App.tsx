import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  BackupError,
  downloadBackup,
  parseBackup,
  type BackupData,
  type BackupErrorCode,
  type Entry,
  type Person,
} from './backup'
import { useBackupReminder } from './backupReminder'
import { BackupReminder } from './components/BackupReminder'
import { downloadCsv } from './csv'
import { BottomNav, type Tab } from './components/BottomNav'
import { DataMenu } from './components/DataMenu'
import { Dialog } from './components/Dialog'
import { EditEntryDialog } from './components/EditEntryDialog'
import { EntryForm } from './components/EntryForm'
import { Icon } from './components/Icon'
import { Ledger } from './components/Ledger'
import { Logo } from './components/Logo'
import { MobileLedger } from './components/MobileLedger'
import { PeopleDialog, PeopleStrip, PeopleSummary } from './components/People'
import { SettingsDialog } from './components/SettingsDialog'
import {
  BalanceList,
  Settlements,
  type SettlementItem,
} from './components/Summary'
import { UndoToast } from './components/UndoToast'
import { summarizeEntry } from './describe'
import {
  focusAfterUpdate,
  PEOPLE_HEADING_ID,
  TRANSFERS_HEADING_ID,
} from './dom'
import { splitEntry, updateEntry, type EntryChanges } from './edit'
import { formatMoney } from './format'
import { MESSAGES, MessagesContext } from './i18n'
import { findSameName } from './people'
import { usePersistence } from './persistence'
import { useLanguage, useTheme } from './preferences'
import { calculateBalances, calculateSettlements, fromCents } from './settle'
import { splitAmong } from './split'
import { useIsMobile } from './useIsMobile'
import './App.css'

type ImportState =
  | { status: 'confirm'; fileName: string; data: BackupData }
  | { status: 'success'; people: number; entries: number }
  | { status: 'error'; code: BackupErrorCode | 'unreadable' }

/** nextId：刪除時排在後面的那筆，復原時插回它前面；null 代表原本是最後一筆 */
type RemovedEntry = { entry: Entry; nextId: string | null }

const STORAGE_PEOPLE = 'splitnote:people'
const STORAGE_ENTRIES = 'splitnote:entries'
const UNDO_MS = 6000

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return `id_${Date.now()}_${Math.random().toString(16).slice(2)}`
}

const safeParse = <T,>(raw: string | null, fallback: T): T => {
  if (!raw) return fallback
  try {
    const parsed = JSON.parse(raw)
    return parsed as T
  } catch {
    return fallback
  }
}

function App() {
  const [people, setPeople] = useState<Person[]>(() => {
    if (typeof window === 'undefined') return []
    const parsed = safeParse<Person[]>(localStorage.getItem(STORAGE_PEOPLE), [])
    return Array.isArray(parsed) ? parsed : []
  })
  const [entries, setEntries] = useState<Entry[]>(() => {
    if (typeof window === 'undefined') return []
    const parsed = safeParse<Entry[]>(localStorage.getItem(STORAGE_ENTRIES), [])
    return Array.isArray(parsed) ? parsed : []
  })

  const [nameInput, setNameInput] = useState('')
  // 按下新增後才提示同名，避免打字途中閃現
  const [nameSubmitted, setNameSubmitted] = useState(false)
  const [fromIds, setFromIds] = useState<string[]>([])
  const [toId, setToId] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const [noteInput, setNoteInput] = useState('')
  const [importState, setImportState] = useState<ImportState | null>(null)
  const [removed, setRemoved] = useState<RemovedEntry | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [personToRemove, setPersonToRemove] = useState<Person | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [paymentToRecord, setPaymentToRecord] = useState<SettlementItem | null>(
    null
  )
  // 僅手機版使用的分頁與視窗
  const [tab, setTab] = useState<Tab>('settle')
  const [mobileView, setMobileView] = useState<
    'form' | 'people' | 'settings' | null
  >(null)
  const isMobile = useIsMobile()
  const { language, chooseLanguage, toggleLanguage } = useLanguage()
  const { theme, savedTheme, chooseTheme, toggleTheme } = useTheme()
  const {
    showReminder,
    lastBackup,
    markBackedUp,
    dismissReminder,
    resetReminder,
  } = useBackupReminder(entries)
  const { persistence, requestPersistence } = usePersistence()
  const t = MESSAGES[language]
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_PEOPLE, JSON.stringify(people))
  }, [people])

  useEffect(() => {
    localStorage.setItem(STORAGE_ENTRIES, JSON.stringify(entries))
  }, [entries])

  useEffect(() => {
    if (!removed) return
    const timer = setTimeout(() => setRemoved(null), UNDO_MS)
    return () => clearTimeout(timer)
  }, [removed])

  const balancesCents = useMemo(
    () => calculateBalances(people, entries),
    [people, entries]
  )

  const settlements = useMemo(
    () => calculateSettlements(balancesCents),
    [balancesCents]
  )

  const peopleById = useMemo(() => {
    const map = new Map<string, string>()
    people.forEach((person) => map.set(person.id, person.name))
    return map
  }, [people])

  const amountValue = Number(amountInput)
  const isAmountValid =
    Number.isFinite(amountValue) &&
    Number.isInteger(amountValue) &&
    amountValue > 0
  // 依人員清單順序，除不盡的零頭才會固定由前面的人負擔
  const uniqueFromIds = people
    .map((person) => person.id)
    .filter((id) => fromIds.includes(id))
  const canAddEntry =
    toId !== '' &&
    // 先付錢的人可以一起分攤，但至少要有另一個人
    uniqueFromIds.some((id) => id !== toId) &&
    isAmountValid

  const handleAddPerson = () => {
    const trimmed = nameInput.trim()
    if (!trimmed) return
    if (findSameName(people, trimmed)) {
      setNameSubmitted(true)
      return
    }
    setPeople((prev) => [...prev, { id: createId(), name: trimmed }])
    setNameInput('')
  }

  const handleRemovePerson = (id: string) => {
    setPeople((prev) => prev.filter((person) => person.id !== id))
    setEntries((prev) =>
      prev.filter((entry) => entry.fromId !== id && entry.toId !== id)
    )
    if (fromIds.includes(id)) {
      setFromIds((prev) => prev.filter((personId) => personId !== id))
    }
    if (toId === id) setToId('')
    setRemoved(null)
  }

  const handleAddEntry = () => {
    if (!canAddEntry) return
    const newEntries: Entry[] = splitAmong(
      amountValue,
      uniqueFromIds,
      toId
    ).map(({ id, amount }) => ({
      id: createId(),
      fromId: id,
      toId,
      amount,
      note: noteInput.trim(),
      createdAt: new Date().toISOString(),
    }))
    setEntries((prev) => [...newEntries, ...prev])
    requestPersistence()
    setAmountInput('')
    setNoteInput('')
  }

  const handleSaveEntry = (id: string, changes: EntryChanges) => {
    setEntries((prev) => updateEntry(prev, id, changes))
  }

  /** 反向記一筆，抵銷這兩人之間的欠款 */
  const handleRecordPayment = ({ fromId, toId, amount }: SettlementItem) =>
    setEntries((prev) => [
      {
        id: createId(),
        fromId: toId,
        toId: fromId,
        amount,
        note: '',
        createdAt: new Date().toISOString(),
        kind: 'payment',
      },
      ...prev,
    ])

  const handleRemoveEntry = (id: string) => {
    const index = entries.findIndex((entry) => entry.id === id)
    if (index === -1) return
    setRemoved({
      entry: entries[index],
      nextId: entries[index + 1]?.id ?? null,
    })
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const handleUndoRemove = () => {
    if (!removed) return
    const { entry, nextId } = removed
    setEntries((prev) => {
      const index = prev.findIndex((item) => item.id === nextId)
      return index === -1
        ? [...prev, entry]
        : [...prev.slice(0, index), entry, ...prev.slice(index)]
    })
    setRemoved(null)
  }

  const handleReset = () => {
    setPeople([])
    setEntries([])
    setFromIds([])
    setToId('')
    setImportState(null)
    setRemoved(null)
    resetReminder()
  }

  const handleSelectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
    // 結果顯示在主畫面上，先離開設定頁
    setMobileView(null)
    try {
      const data = parseBackup(await file.text())
      setImportState({ status: 'confirm', fileName: file.name, data })
    } catch (error) {
      setImportState({
        status: 'error',
        code: error instanceof BackupError ? error.code : 'unreadable',
      })
    } finally {
      // 清空後才能再次選取同一個檔案
      input.value = ''
    }
  }

  const handleConfirmImport = (data: BackupData) => {
    setPeople(data.people)
    setEntries(data.entries)
    // 內容與備份檔相同，等於剛備份過
    markBackedUp()
    requestPersistence()
    setFromIds([])
    setToId('')
    setRemoved(null)
    setImportState({
      status: 'success',
      people: data.people.length,
      entries: data.entries.length,
    })
  }

  const handleExport = () => {
    downloadBackup({ people, entries })
    markBackedUp()
  }
  const handleExportCsv = () => downloadCsv({ people, entries }, t)
  const handleImport = () => fileInputRef.current?.click()

  const changeTab = (next: Tab) => {
    setTab(next)
    window.scrollTo(0, 0)
  }

  const backupReminder = showReminder && (
    <BackupReminder
      hasBackup={lastBackup !== null}
      onExport={() => {
        handleExport()
        // 提醒會消失，原本的按鈕已不存在
        focusAfterUpdate(TRANSFERS_HEADING_ID)
      }}
      onDismiss={() => {
        dismissReminder()
        focusAfterUpdate(TRANSFERS_HEADING_ID)
      }}
    />
  )

  const renderEntryForm = (onAdded?: () => void) => (
    <EntryForm
      amountFirst={isMobile}
      people={people}
      payerIds={uniqueFromIds}
      payeeId={toId}
      amountInput={amountInput}
      noteInput={noteInput}
      isAmountValid={isAmountValid}
      canSubmit={canAddEntry}
      onTogglePayer={(id) =>
        setFromIds((prev) =>
          prev.includes(id)
            ? prev.filter((personId) => personId !== id)
            : [...prev, id]
        )
      }
      onToggleEveryone={() =>
        setFromIds(
          uniqueFromIds.length === people.length
            ? []
            : people.map((person) => person.id)
        )
      }
      onTogglePayee={(id) => setToId((prev) => (prev === id ? '' : id))}
      onAmountChange={setAmountInput}
      onNoteChange={setNoteInput}
      onSubmit={() => {
        handleAddEntry()
        onAdded?.()
      }}
    />
  )

  const balanceList = (
    <BalanceList
      balances={people.map((person) => ({
        person,
        amount: fromCents(balancesCents.get(person.id) ?? 0),
      }))}
    />
  )

  const settlementProps = {
    settlements: settlements.map((item) => ({
      ...item,
      amount: fromCents(item.amount),
    })),
    peopleById,
    hasEntries: entries.length > 0,
  }

  const peopleProps = {
    people,
    name: nameInput,
    takenName: nameSubmitted
      ? findSameName(people, nameInput)?.name
      : undefined,
    onNameChange: (name: string) => {
      setNameInput(name)
      setNameSubmitted(false)
    },
    onAdd: handleAddPerson,
    onRemove: setPersonToRemove,
  }

  const entryToEdit = entries.find((entry) => entry.id === editingId)

  const removeCount = personToRemove
    ? entries.filter(
        (entry) =>
          entry.fromId === personToRemove.id || entry.toId === personToRemove.id
      ).length
    : 0

  return (
    <MessagesContext value={t}>
      <div className="app">
        <header className="app-header">
          <h1>
            <Logo />
            <span className="app-name">{t.appName}</span>
          </h1>
          <div className="header-actions">
            {isMobile ? (
              <button
                type="button"
                className="icon-button"
                aria-label={t.settings}
                onClick={() => setMobileView('settings')}
              >
                <Icon name="gear" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="icon-button"
                  aria-label={
                    theme === 'dark' ? t.switchToLight : t.switchToDark
                  }
                  title={theme === 'dark' ? t.switchToLight : t.switchToDark}
                  onClick={toggleTheme}
                >
                  <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
                </button>
                <button
                  type="button"
                  className="button quiet"
                  lang={language === 'zh' ? 'en' : 'zh-Hant'}
                  onClick={toggleLanguage}
                >
                  {language === 'zh' ? 'English' : '中文'}
                </button>
                <DataMenu
                  canExport={people.length > 0}
                  canExportCsv={entries.length > 0}
                  onExport={handleExport}
                  onExportCsv={handleExportCsv}
                  onImport={handleImport}
                  onReset={() => setResetOpen(true)}
                />
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label={t.chooseFile}
            hidden
            onChange={handleSelectFile}
          />
        </header>

        <div className="notice-region" role="status">
          {importState && importState.status !== 'confirm' && (
            <div className={`notice ${importState.status}`}>
              <p>
                {importState.status === 'success'
                  ? t.imported(importState.people, importState.entries)
                  : t.importFailed(t.importErrors[importState.code])}
              </p>
              <button
                type="button"
                className="button quiet"
                onClick={() => setImportState(null)}
              >
                {t.close}
              </button>
            </div>
          )}
        </div>

        {isMobile ? (
          <main className="stack">
            {people.length === 0 || tab === 'settle' ? (
              <>
                {backupReminder}
                <PeopleSummary
                  people={people}
                  onManage={() => setMobileView('people')}
                />
                {people.length > 0 && (
                  <>
                    <Settlements
                      {...settlementProps}
                      onMarkPaid={setPaymentToRecord}
                    />
                    <section className="card">
                      <h2 className="section-title">{t.balances}</h2>
                      {balanceList}
                    </section>
                  </>
                )}
              </>
            ) : (
              <MobileLedger
                entries={entries}
                people={people}
                peopleById={peopleById}
                onEdit={setEditingId}
              />
            )}
            <UndoToast
              removed={
                removed && {
                  id: removed.entry.id,
                  summary: summarizeEntry(t, peopleById, removed.entry),
                }
              }
              onUndo={handleUndoRemove}
            />
            {people.length > 0 && (
              <BottomNav
                tab={tab}
                onChange={changeTab}
                onAdd={() => setMobileView('form')}
              />
            )}
          </main>
        ) : (
          <main className="stack">
            {backupReminder}
            <PeopleStrip {...peopleProps} />
            <div className="columns">
              <div className="stack">
                <section className="card">
                  <div className="card-title">
                    <h2>{t.newEntry}</h2>
                  </div>
                  {renderEntryForm()}
                </section>
                <Ledger
                  entries={entries}
                  peopleById={peopleById}
                  removedEntry={removed?.entry ?? null}
                  onEdit={setEditingId}
                  onRemove={handleRemoveEntry}
                  onUndo={handleUndoRemove}
                />
              </div>
              <div className="stack">
                <Settlements
                  {...settlementProps}
                  onMarkPaid={setPaymentToRecord}
                />
                <section className="card">
                  <div className="card-title">
                    <h2>{t.balances}</h2>
                  </div>
                  {balanceList}
                </section>
              </div>
            </div>
          </main>
        )}

        {isMobile && mobileView === 'form' && (
          <Dialog
            closable
            title={t.newEntry}
            onClose={() => setMobileView(null)}
          >
            {(close) => renderEntryForm(close)}
          </Dialog>
        )}

        {isMobile && mobileView === 'settings' && (
          <SettingsDialog
            theme={savedTheme}
            language={language}
            canExport={people.length > 0}
            canExportCsv={entries.length > 0}
            lastBackup={lastBackup}
            persistence={persistence}
            onThemeChange={chooseTheme}
            onLanguageChange={chooseLanguage}
            onExport={handleExport}
            onExportCsv={handleExportCsv}
            onImport={handleImport}
            onReset={() => setResetOpen(true)}
            onClose={() => setMobileView(null)}
          />
        )}

        {paymentToRecord && (
          <Dialog title={t.paidTitle} onClose={() => setPaymentToRecord(null)}>
            {(close) => (
              <>
                <p>
                  {t.paidBody(
                    peopleById.get(paymentToRecord.fromId) ?? t.unknown,
                    peopleById.get(paymentToRecord.toId) ?? t.unknown,
                    formatMoney(paymentToRecord.amount)
                  )}
                </p>
                <div className="dialog-actions">
                  <button
                    type="button"
                    className="button ghost"
                    data-autofocus
                    onClick={() => close()}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    className="button primary"
                    onClick={() =>
                      close(() => {
                        handleRecordPayment(paymentToRecord)
                        // 原本的按鈕已不存在
                        focusAfterUpdate(TRANSFERS_HEADING_ID)
                      })
                    }
                  >
                    {t.confirmPaid}
                  </button>
                </div>
              </>
            )}
          </Dialog>
        )}

        {isMobile && mobileView === 'people' && (
          <PeopleDialog {...peopleProps} onClose={() => setMobileView(null)} />
        )}

        {entryToEdit && (
          <EditEntryDialog
            entry={entryToEdit}
            people={people}
            onSave={(changes) => handleSaveEntry(entryToEdit.id, changes)}
            onSplit={(changes) =>
              setEntries((prev) =>
                splitEntry(
                  prev,
                  entryToEdit.id,
                  changes,
                  people.map((person) => person.id),
                  createId
                )
              )
            }
            onRemove={() => handleRemoveEntry(entryToEdit.id)}
            onClose={() => setEditingId(null)}
          />
        )}

        {importState?.status === 'confirm' && (
          <Dialog title={t.importTitle} onClose={() => setImportState(null)}>
            {(close) => (
              <>
                <p>
                  {t.importBody(
                    importState.fileName,
                    {
                      people: importState.data.people.length,
                      entries: importState.data.entries.length,
                    },
                    { people: people.length, entries: entries.length }
                  )}
                </p>
                <div className="dialog-actions">
                  <button
                    type="button"
                    className="button ghost"
                    data-autofocus
                    onClick={() => close()}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    className="button primary"
                    onClick={() => handleConfirmImport(importState.data)}
                  >
                    {t.confirmImport}
                  </button>
                </div>
              </>
            )}
          </Dialog>
        )}

        {resetOpen && (
          <Dialog title={t.clearTitle} onClose={() => setResetOpen(false)}>
            {(close) => (
              <>
                <p>{t.clearBody(people.length, entries.length)}</p>
                <div className="dialog-actions">
                  <button
                    type="button"
                    className="button quiet push"
                    disabled={people.length === 0}
                    onClick={handleExport}
                  >
                    {t.exportFirst}
                  </button>
                  <button
                    type="button"
                    className="button ghost"
                    data-autofocus
                    onClick={() => close()}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    className="button danger"
                    onClick={() =>
                      close(() => {
                        handleReset()
                        setMobileView(null)
                      })
                    }
                  >
                    {t.clear}
                  </button>
                </div>
              </>
            )}
          </Dialog>
        )}

        {personToRemove && (
          <Dialog
            title={t.removeTitle(personToRemove.name)}
            onClose={() => setPersonToRemove(null)}
          >
            {(close) => (
              <>
                <p>{t.removeBody(personToRemove.name, removeCount)}</p>
                <div className="dialog-actions">
                  <button
                    type="button"
                    className="button ghost"
                    data-autofocus
                    onClick={() => close()}
                  >
                    {t.cancel}
                  </button>
                  <button
                    type="button"
                    className="button danger"
                    onClick={() =>
                      close(() => {
                        handleRemovePerson(personToRemove.id)
                        // 原本的移除按鈕已不存在
                        focusAfterUpdate(PEOPLE_HEADING_ID)
                      })
                    }
                  >
                    {t.remove}
                  </button>
                </div>
              </>
            )}
          </Dialog>
        )}
      </div>
    </MessagesContext>
  )
}

export default App
