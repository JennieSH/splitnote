import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  downloadBackup,
  parseBackup,
  type BackupData,
  type Entry,
  type Person,
} from './backup'
import { DataMenu } from './components/DataMenu'
import { Dialog } from './components/Dialog'
import { EntryForm } from './components/EntryForm'
import { Icon } from './components/Icon'
import { Ledger } from './components/Ledger'
import { PeopleDialog, PeopleStrip, PeopleSummary } from './components/People'
import { BalanceList, Settlements } from './components/Summary'
import { focusAfterUpdate, PEOPLE_HEADING_ID } from './dom'
import { splitAmount } from './split'
import { useIsMobile } from './useIsMobile'
import './App.css'

type ImportState =
  | { status: 'confirm'; fileName: string; data: BackupData }
  | { status: 'success' | 'error'; message: string }

/** nextId：刪除時排在後面的那筆，復原時插回它前面；null 代表原本是最後一筆 */
type RemovedEntry = { entry: Entry; nextId: string | null }

// 沿用改名前的代號，更改會讀不到使用者既有的資料
const STORAGE_PEOPLE = 'family-note:people'
const STORAGE_ENTRIES = 'family-note:entries'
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

const toCents = (value: number) => Math.round(value * 100)
const fromCents = (value: number) => value / 100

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
  const [fromIds, setFromIds] = useState<string[]>([])
  const [toId, setToId] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const [noteInput, setNoteInput] = useState('')
  const [importState, setImportState] = useState<ImportState | null>(null)
  const [removed, setRemoved] = useState<RemovedEntry | null>(null)
  const [personToRemove, setPersonToRemove] = useState<Person | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  // 僅手機版使用的全螢幕視窗
  const [mobileView, setMobileView] = useState<'form' | 'people' | null>(null)
  const isMobile = useIsMobile()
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

  const balancesCents = useMemo(() => {
    const map = new Map<string, number>()
    people.forEach((person) => map.set(person.id, 0))
    entries.forEach((entry) => {
      const amount = toCents(entry.amount)
      map.set(entry.fromId, (map.get(entry.fromId) ?? 0) - amount)
      map.set(entry.toId, (map.get(entry.toId) ?? 0) + amount)
    })
    return map
  }, [people, entries])

  const settlements = useMemo(() => {
    const creditors = [] as { id: string; amount: number }[]
    const debtors = [] as { id: string; amount: number }[]

    balancesCents.forEach((amount, id) => {
      if (amount > 0) creditors.push({ id, amount })
      if (amount < 0) debtors.push({ id, amount: -amount })
    })

    creditors.sort((a, b) => b.amount - a.amount)
    debtors.sort((a, b) => b.amount - a.amount)

    const results: { fromId: string; toId: string; amount: number }[] = []
    let i = 0
    let j = 0

    while (i < debtors.length && j < creditors.length) {
      const debtor = debtors[i]
      const creditor = creditors[j]
      const transfer = Math.min(debtor.amount, creditor.amount)

      if (transfer > 0) {
        results.push({
          fromId: debtor.id,
          toId: creditor.id,
          amount: transfer,
        })
      }

      debtor.amount -= transfer
      creditor.amount -= transfer

      if (debtor.amount === 0) i += 1
      if (creditor.amount === 0) j += 1
    }

    return results
  }, [balancesCents])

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
    uniqueFromIds.length > 0 &&
    toId !== '' &&
    uniqueFromIds.every((id) => id !== toId) &&
    isAmountValid

  const handleAddPerson = () => {
    const trimmed = nameInput.trim()
    if (!trimmed) return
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
    const shares = splitAmount(amountValue, uniqueFromIds.length)
    const newEntries: Entry[] = uniqueFromIds.map((payerId, index) => ({
      id: createId(),
      fromId: payerId,
      toId,
      amount: shares[index],
      note: noteInput.trim(),
      createdAt: new Date().toISOString(),
    }))
    setEntries((prev) => [...newEntries, ...prev])
    setAmountInput('')
    setNoteInput('')
    setMobileView(null)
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
        message: `匯入失敗：${error instanceof Error ? error.message : '無法讀取檔案。'}`,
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
      message: `已匯入 ${data.people.length} 位人員、${data.entries.length} 筆帳務。`,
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
    onNameChange: setNameInput,
    onAdd: handleAddPerson,
    onRemove: setPersonToRemove,
  }

  const removeCount = personToRemove
    ? entries.filter(
        (entry) =>
          entry.fromId === personToRemove.id || entry.toId === personToRemove.id
      ).length
    : 0

  return (
    <div className="app">
      <header className="app-header">
        <h1>分帳筆記</h1>
        <DataMenu
          compact={isMobile}
          canExport={people.length > 0}
          onExport={handleExport}
          onImport={() => fileInputRef.current?.click()}
          onReset={() => setResetOpen(true)}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          aria-label="選擇備份檔"
          hidden
          onChange={handleSelectFile}
        />
      </header>

      <div className="notice-region" role="status">
        {importState && importState.status !== 'confirm' && (
          <div className={`notice ${importState.status}`}>
            <p>{importState.message}</p>
            <button
              type="button"
              className="button quiet"
              onClick={() => setImportState(null)}
            >
              關閉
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
                    查看個人淨額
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
                  記一筆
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
                  <h2>記一筆</h2>
                </div>
                {entryForm}
              </section>
              {ledger}
            </div>
            <div className="stack">
              <Settlements {...settlementProps} />
              <section className="card">
                <div className="card-title">
                  <h2>個人淨額</h2>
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
          title="記一筆"
          onClose={() => setMobileView(null)}
        >
          {entryForm}
        </Dialog>
      )}

      {isMobile && mobileView === 'people' && (
        <PeopleDialog {...peopleProps} onClose={() => setMobileView(null)} />
      )}

      {importState?.status === 'confirm' && (
        <Dialog title="匯入備份？" onClose={() => setImportState(null)}>
          <p>
            「{importState.fileName}」包含 {importState.data.people.length}{' '}
            位人員、{importState.data.entries.length}{' '}
            筆帳務。匯入後會取代目前的 {people.length} 位人員、
            {entries.length} 筆帳務，且無法復原。
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button ghost"
              data-autofocus
              onClick={() => setImportState(null)}
            >
              取消
            </button>
            <button
              type="button"
              className="button primary"
              onClick={() => handleConfirmImport(importState.data)}
            >
              確認匯入
            </button>
          </div>
        </Dialog>
      )}

      {resetOpen && (
        <Dialog title="清除所有資料？" onClose={() => setResetOpen(false)}>
          <p>
            會刪除 {people.length} 位人員、{entries.length} 筆帳務，且無法復原。
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button quiet push"
              disabled={people.length === 0}
              onClick={handleExport}
            >
              先匯出備份
            </button>
            <button
              type="button"
              className="button ghost"
              data-autofocus
              onClick={() => setResetOpen(false)}
            >
              取消
            </button>
            <button
              type="button"
              className="button danger"
              onClick={() => {
                setResetOpen(false)
                handleReset()
              }}
            >
              清除
            </button>
          </div>
        </Dialog>
      )}

      {personToRemove && (
        <Dialog
          title={`移除「${personToRemove.name}」？`}
          onClose={() => setPersonToRemove(null)}
        >
          <p>
            {removeCount > 0
              ? `會一併刪除與「${personToRemove.name}」有關的 ${removeCount} 筆帳務，且無法復原。`
              : `「${personToRemove.name}」沒有相關帳務，不會影響其他紀錄。`}
          </p>
          <div className="dialog-actions">
            <button
              type="button"
              className="button ghost"
              data-autofocus
              onClick={() => setPersonToRemove(null)}
            >
              取消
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
              移除
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}

export default App
