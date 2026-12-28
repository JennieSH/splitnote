import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import {
  downloadBackup,
  parseBackup,
  type BackupData,
  type Entry,
  type Person,
} from './backup'
import './App.css'

type ImportState =
  | { status: 'confirm'; fileName: string; data: BackupData }
  | { status: 'success' | 'error'; message: string }

const STORAGE_PEOPLE = 'family-note:people'
const STORAGE_ENTRIES = 'family-note:entries'
const CURRENCY = new Intl.NumberFormat('zh-TW', {
  style: 'currency',
  currency: 'TWD',
  maximumFractionDigits: 2,
})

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

  const [peopleOpen, setPeopleOpen] = useState(true)
  const [nameInput, setNameInput] = useState('')
  const [fromIds, setFromIds] = useState<string[]>([])
  const [toId, setToId] = useState('')
  const [amountInput, setAmountInput] = useState('')
  const [noteInput, setNoteInput] = useState('')
  const [importState, setImportState] = useState<ImportState | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_PEOPLE, JSON.stringify(people))
  }, [people])

  useEffect(() => {
    localStorage.setItem(STORAGE_ENTRIES, JSON.stringify(entries))
  }, [entries])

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
  const uniqueFromIds = Array.from(new Set(fromIds))
  const canAddEntry =
    uniqueFromIds.length > 0 &&
    toId &&
    uniqueFromIds.every((id) => id !== toId) &&
    Number.isFinite(amountValue) &&
    Number.isInteger(amountValue) &&
    amountValue > 0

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
  }

  const handleAddEntry = () => {
    if (!canAddEntry) return
    const perPerson = Math.round((amountValue / uniqueFromIds.length) * 100) / 100
    const newEntries: Entry[] = uniqueFromIds.map((payerId) => ({
      id: createId(),
      fromId: payerId,
      toId,
      amount: perPerson,
      note: noteInput.trim(),
      createdAt: new Date().toISOString(),
    }))
    setEntries((prev) => [...newEntries, ...prev])
    setAmountInput('')
    setNoteInput('')
  }

  const handleRemoveEntry = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const handleReset = () => {
    setPeople([])
    setEntries([])
    setFromIds([])
    setToId('')
    setImportState(null)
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
    setImportState({
      status: 'success',
      message: `已匯入 ${data.people.length} 位人員、${data.entries.length} 筆帳務。`,
    })
  }

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <p className="eyebrow">Family Note</p>
          <h1>家庭記帳・快速結算</h1>
          <p className="subtitle">
            先新增人員，再記錄「誰要給誰多少錢」，系統會即時算出誰該付給誰。
          </p>
        </div>
        <div className="header-actions">
          <button
            className="ghost"
            onClick={() => downloadBackup({ people, entries })}
            disabled={people.length === 0}
          >
            匯出
          </button>
          <button
            className="ghost"
            onClick={() => fileInputRef.current?.click()}
          >
            匯入
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            aria-label="選擇備份檔"
            hidden
            onChange={handleSelectFile}
          />
          <button className="ghost" onClick={handleReset}>
            清除所有資料
          </button>
        </div>
      </header>

      {importState && (
        <div
          className={`notice ${importState.status}`}
          role={importState.status === 'success' ? 'status' : 'alert'}
        >
          {importState.status === 'confirm' ? (
            <>
              <p>
                「{importState.fileName}」包含 {importState.data.people.length}{' '}
                位人員、{importState.data.entries.length}{' '}
                筆帳務。匯入後會取代目前的 {people.length} 位人員、
                {entries.length} 筆帳務，且無法復原。
              </p>
              <div className="notice-actions">
                <button
                  className="small"
                  onClick={() => handleConfirmImport(importState.data)}
                >
                  確認匯入
                </button>
                <button
                  className="ghost small"
                  onClick={() => setImportState(null)}
                >
                  取消
                </button>
              </div>
            </>
          ) : (
            <>
              <p>{importState.message}</p>
              <button className="text" onClick={() => setImportState(null)}>
                關閉
              </button>
            </>
          )}
        </div>
      )}

      <main className={`layout ${peopleOpen ? 'expanded' : 'compact'}`}>
        <section
          className={`card people-card ${peopleOpen ? 'open' : 'collapsed'}`}
        >
          <div className="card-title">
            <div className="title-stack">
              <h2>人員</h2>
              <span>{people.length} 人</span>
              <div className="avatar-row">
                {people.length === 0 && (
                  <span className="avatar-empty">尚未新增</span>
                )}
                {people.map((person) => (
                  <span key={person.id} className="avatar">
                    {person.name.slice(0, 1)}
                  </span>
                ))}
              </div>
            </div>
            <button
              className="ghost small"
              onClick={() => setPeopleOpen((prev) => !prev)}
            >
              {peopleOpen ? '收合' : '展開'}
            </button>
          </div>
          <div className="collapsible">
            <div className="input-row">
              <input
                type="text"
                placeholder="新增人員姓名"
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
              />
              <button onClick={handleAddPerson}>新增</button>
            </div>
            <ul className="people-list">
              {people.length === 0 && (
                <li className="empty">還沒有成員，先新增第一位吧。</li>
              )}
              {people.map((person, index) => (
                <li
                  key={person.id}
                  className="pill"
                  style={{ ['--delay' as string]: `${index * 40}ms` }}
                >
                  <span>{person.name}</span>
                  <button
                    className="text"
                    onClick={() => handleRemovePerson(person.id)}
                  >
                    移除
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="card">
          <div className="card-title">
            <h2>新增帳務</h2>
            <span>{entries.length} 筆</span>
          </div>
          <div className="form-grid">
            <label>
              <span>誰要給</span>
              <select
                multiple
                value={fromIds}
                onChange={(event) => {
                  const values = Array.from(event.target.selectedOptions).map(
                    (option) => option.value
                  )
                  setFromIds(values)
                }}
              >
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>給誰</span>
              <select
                value={toId}
                onChange={(event) => setToId(event.target.value)}
              >
                <option value="">選擇人員</option>
                {people.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>金額</span>
              <input
                type="number"
                min="1"
                step="1"
                placeholder="0"
                value={amountInput}
                onChange={(event) => setAmountInput(event.target.value)}
              />
            </label>
            <label className="full">
              <span>備註（可選）</span>
              <input
                type="text"
                placeholder="例如：午餐、車資"
                value={noteInput}
                onChange={(event) => setNoteInput(event.target.value)}
              />
            </label>
          </div>
          <div className="actions">
            <button onClick={handleAddEntry} disabled={!canAddEntry}>
              新增帳務
            </button>
            {!canAddEntry && (
              <p className="hint">請選擇付款人、收款人並輸入金額。</p>
            )}
          </div>

          <ul className="entry-list">
            {entries.length === 0 && (
              <li className="empty">還沒有帳務紀錄。</li>
            )}
            {entries.map((entry, index) => (
              <li
                key={entry.id}
                className="entry"
                style={{ ['--delay' as string]: `${index * 40}ms` }}
              >
                <div>
                  <p className="entry-main">
                    <strong>{peopleById.get(entry.fromId) ?? '未知'}</strong>
                    <span> → </span>
                    <strong>{peopleById.get(entry.toId) ?? '未知'}</strong>
                  </p>
                  <p className="entry-sub">
                    {entry.note || '無備註'}
                  </p>
                </div>
                <div className="entry-meta">
                  <span>{CURRENCY.format(entry.amount)}</span>
                  <button
                    className="text"
                    onClick={() => handleRemoveEntry(entry.id)}
                  >
                    刪除
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card highlight">
          <div className="card-title">
            <h2>結算結果</h2>
            <span>即時更新</span>
          </div>
          <div className="summary">
            <div>
              <h3>個人淨額</h3>
              <ul className="balance-list">
                {people.length === 0 && (
                  <li className="empty">新增人員後即可看到淨額。</li>
                )}
                {people.map((person) => {
                  const amount = balancesCents.get(person.id) ?? 0
                  const positive = amount > 0
                  const negative = amount < 0
                  return (
                    <li key={person.id} className="balance">
                      <span>{person.name}</span>
                      <span
                        className={positive ? 'pos' : negative ? 'neg' : ''}
                      >
                        {amount === 0
                          ? '結清'
                          : `${positive ? '可收回' : '需支付'} ${CURRENCY.format(
                              Math.abs(fromCents(amount))
                            )}`}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div>
              <h3>建議轉帳</h3>
              <ul className="balance-list">
                {settlements.length === 0 && (
                  <li className="empty">所有人已結清。</li>
                )}
                {settlements.map((item, index) => (
                  <li
                    key={`${item.fromId}-${item.toId}-${index}`}
                    className="balance"
                  >
                    <span>
                      {peopleById.get(item.fromId) ?? '未知'} →{' '}
                      {peopleById.get(item.toId) ?? '未知'}
                    </span>
                    <span className="neg">
                      {CURRENCY.format(fromCents(item.amount))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
