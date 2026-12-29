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
import { downloadCsv } from './csv'
import { DataMenu } from './components/DataMenu'
import { Dialog } from './components/Dialog'
import { EditEntryDialog } from './components/EditEntryDialog'
import { EditPersonDialog } from './components/EditPersonDialog'
import { EntryForm } from './components/EntryForm'
import { Icon } from './components/Icon'
import { Ledger } from './components/Ledger'
import { PeopleDialog, PeopleStrip, PeopleSummary } from './components/People'
import { BalanceList, Settlements } from './components/Summary'
import { focusAfterUpdate, PEOPLE_HEADING_ID } from './dom'
import { updateEntry, type EntryChanges } from './edit'
import { MESSAGES, MessagesContext } from './i18n'
import { findSameName } from './people'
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
  const [personToEdit, setPersonToEdit] = useState<Person | null>(null)
  const [personToRemove, setPersonToRemove] = useState<Person | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  // 僅手機版使用的全螢幕視窗
  const [mobileView, setMobileView] = useState<'form' | 'people' | null>(null)
  const isMobile = useIsMobile()
  const { language, toggleLanguage } = useLanguage()
  const { theme, toggleTheme } = useTheme()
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

  const handleRenamePerson = (id: string, name: string) => {
    setPeople((prev) =>
      prev.map((person) => (person.id === id ? { ...person, name } : person))
    )
    setPersonToEdit(null)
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
    setAmountInput('')
    setNoteInput('')
    setMobileView(null)
  }

  const handleSaveEntry = (id: string, changes: EntryChanges) => {
    setEntries((prev) => updateEntry(prev, id, changes))
    setEditingId(null)
  }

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
  }

  const handleSelectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target
    const file = input.files?.[0]
    if (!file) return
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
    setFromIds([])
    setToId('')
    setRemoved(null)
    setImportState({
      status: 'success',
      people: data.people.length,
      entries: data.entries.length,
    })
  }

  const handleExport = () => downloadBackup({ people, entries })

  const entryForm = (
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
      onSubmit={handleAddEntry}
    />
  )

  const ledger = (
    <Ledger
      entries={entries}
      peopleById={peopleById}
      removedEntry={removed?.entry ?? null}
      onEdit={setEditingId}
      onRemove={handleRemoveEntry}
      onUndo={handleUndoRemove}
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
    onEdit: setPersonToEdit,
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
          <h1>{t.appName}</h1>
          <div className="header-actions">
            <button
              type="button"
              className="icon-button"
              aria-label={theme === 'dark' ? t.switchToLight : t.switchToDark}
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
              compact={isMobile}
              canExport={people.length > 0}
              canExportCsv={entries.length > 0}
              onExport={handleExport}
              onExportCsv={() => downloadCsv({ people, entries }, t)}
              onImport={() => fileInputRef.current?.click()}
              onReset={() => setResetOpen(true)}
            />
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
            <PeopleSummary
              people={people}
              onManage={() => setMobileView('people')}
            />
            {(people.length > 0 || entries.length > 0) && (
              <>
                <Settlements {...settlementProps}>
                  <details className="balance-details">
                    <summary>
                      {t.showBalances}
                      <Icon name="chevron" />
                    </summary>
                    {balanceList}
                  </details>
                </Settlements>
                {ledger}
                <div className="bottom-bar">
                  <button
                    type="button"
                    className="button primary block"
                    onClick={() => setMobileView('form')}
                  >
                    <Icon name="plus" />
                    {t.newEntry}
                  </button>
                </div>
              </>
            )}
          </main>
        ) : (
          <main className="stack">
            <PeopleStrip {...peopleProps} />
            <div className="columns">
              <div className="stack">
                <section className="card">
                  <div className="card-title">
                    <h2>{t.newEntry}</h2>
                  </div>
                  {entryForm}
                </section>
                {ledger}
              </div>
              <div className="stack">
                <Settlements {...settlementProps} />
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
            variant="full"
            title={t.newEntry}
            onClose={() => setMobileView(null)}
          >
            {entryForm}
          </Dialog>
        )}

        {isMobile && mobileView === 'people' && (
          <PeopleDialog
            {...peopleProps}
            onRemove={setPersonToRemove}
            onClose={() => setMobileView(null)}
          />
        )}

        {personToEdit && (
          <EditPersonDialog
            person={personToEdit}
            people={people}
            onSave={(name) => handleRenamePerson(personToEdit.id, name)}
            onRemove={() => {
              setPersonToEdit(null)
              setPersonToRemove(personToEdit)
            }}
            onClose={() => setPersonToEdit(null)}
          />
        )}

        {entryToEdit && (
          <EditEntryDialog
            entry={entryToEdit}
            people={people}
            fullScreen={isMobile}
            onSave={(changes) => handleSaveEntry(entryToEdit.id, changes)}
            onClose={() => setEditingId(null)}
          />
        )}

        {importState?.status === 'confirm' && (
          <Dialog title={t.importTitle} onClose={() => setImportState(null)}>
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
                onClick={() => setImportState(null)}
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
          </Dialog>
        )}

        {resetOpen && (
          <Dialog title={t.clearTitle} onClose={() => setResetOpen(false)}>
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
                onClick={() => setResetOpen(false)}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="button danger"
                onClick={() => {
                  setResetOpen(false)
                  handleReset()
                }}
              >
                {t.clear}
              </button>
            </div>
          </Dialog>
        )}

        {personToRemove && (
          <Dialog
            title={t.removeTitle(personToRemove.name)}
            onClose={() => setPersonToRemove(null)}
          >
            <p>{t.removeBody(personToRemove.name, removeCount)}</p>
            <div className="dialog-actions">
              <button
                type="button"
                className="button ghost"
                data-autofocus
                onClick={() => setPersonToRemove(null)}
              >
                {t.cancel}
              </button>
              <button
                type="button"
                className="button danger"
                onClick={() => {
                  setPersonToRemove(null)
                  handleRemovePerson(personToRemove.id)
                  // 原本的移除按鈕已不存在
                  focusAfterUpdate(PEOPLE_HEADING_ID)
                }}
              >
                {t.remove}
              </button>
            </div>
          </Dialog>
        )}
      </div>
    </MessagesContext>
  )
}

export default App
