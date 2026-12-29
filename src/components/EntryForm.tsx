import type { Person } from '../backup'
import { blockImeSubmit } from '../dom'
import { formatMoney } from '../format'
import { useMessages, type Messages } from '../i18n'
import { splitAmount } from '../split'
import { PersonChips } from './PersonChips'

type EntryFormProps = {
  /** 手機版金額優先並放大 */
  amountFirst: boolean
  people: Person[]
  payerIds: string[]
  payeeId: string
  amountInput: string
  noteInput: string
  isAmountValid: boolean
  canSubmit: boolean
  onTogglePayer: (id: string) => void
  onToggleEveryone: () => void
  onTogglePayee: (id: string) => void
  onAmountChange: (value: string) => void
  onNoteChange: (value: string) => void
  onSubmit: () => void
}

const describeSplit = (t: Messages, total: number, count: number) => {
  const shares = splitAmount(total, count)
  const high = shares[0]
  const low = shares[count - 1]
  if (high === low) return t.splitEvenly(count, formatMoney(high))
  const highCount = shares.filter((share) => share === high).length
  return t.splitUnevenly(
    count,
    { count: highCount, share: formatMoney(high) },
    { count: count - highCount, share: formatMoney(low) }
  )
}

const describeOwnShare = (
  t: Messages,
  total: number,
  payerIds: string[],
  payee: Person
) => {
  const own = splitAmount(total, payerIds.length)[payerIds.indexOf(payee.id)]
  return t.ownShare(payee.name, formatMoney(own), formatMoney(total - own))
}

export function EntryForm({
  amountFirst,
  people,
  payerIds,
  payeeId,
  amountInput,
  noteInput,
  isAmountValid,
  canSubmit,
  onTogglePayer,
  onToggleEveryone,
  onTogglePayee,
  onAmountChange,
  onNoteChange,
  onSubmit,
}: EntryFormProps) {
  const t = useMessages()
  const emptyText =
    people.length === 0
      ? t.needPeople
      : people.length === 1
        ? t.needAnotherPerson
        : undefined
  const payee = people.find((person) => person.id === payeeId)
  const payeeShares = payee !== undefined && payerIds.includes(payee.id)

  const missing = [
    payerIds.length === 0 && t.missingPayers,
    payeeShares && payerIds.length === 1 && t.missingOthers,
    !payeeId && t.missingPayee,
    !isAmountValid && (amountInput ? t.invalidAmount : t.missingAmount),
  ].filter((item) => item !== false)

  const amountField = (
    <label className={`field ${amountFirst ? 'amount-large' : ''}`}>
      <span className="field-label">{t.total}</span>
      <input
        type="number"
        inputMode="numeric"
        min="1"
        step="1"
        placeholder="0"
        data-autofocus={amountFirst || undefined}
        value={amountInput}
        onChange={(event) => onAmountChange(event.target.value)}
      />
    </label>
  )

  const noteField = (
    <label className="field">
      <span className="field-label">{t.note}</span>
      <input
        type="text"
        placeholder={t.notePlaceholder}
        autoComplete="off"
        value={noteInput}
        onChange={(event) => onNoteChange(event.target.value)}
      />
    </label>
  )

  return (
    <form
      className="entry-form"
      noValidate
      onKeyDown={blockImeSubmit}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
    >
      {amountFirst && amountField}
      <PersonChips
        label={t.payers}
        people={people}
        selectedIds={payerIds}
        emptyText={emptyText}
        everyone={{ label: t.everyone, onToggle: onToggleEveryone }}
        onToggle={onTogglePayer}
      />
      <PersonChips
        label={t.payeeWhoPaid}
        people={people}
        selectedIds={payeeId ? [payeeId] : []}
        emptyText={emptyText}
        onToggle={onTogglePayee}
      />
      {amountFirst ? (
        noteField
      ) : (
        <div className="field-pair">
          {amountField}
          {noteField}
        </div>
      )}
      {payerIds.length > 1 && isAmountValid && (
        <p className="split-line">
          {describeSplit(t, Number(amountInput), payerIds.length)}
          {payeeShares && (
            <span className="split-note">
              {describeOwnShare(t, Number(amountInput), payerIds, payee)}
            </span>
          )}
        </p>
      )}
      <button
        type="submit"
        className="button primary block"
        disabled={!canSubmit}
      >
        {t.addEntry}
      </button>
      {missing.length > 0 && <p className="hint">{t.stillNeeded(missing)}</p>}
    </form>
  )
}
