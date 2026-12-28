import { useId } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { blockImeSubmit } from '../dom'
import { formatMoney } from '../format'
import { useMessages, type Messages } from '../i18n'
import { splitAmount } from '../split'
import { Avatar } from './Avatar'
import { Icon } from './Icon'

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
  onTogglePayee: (id: string) => void
  onAmountChange: (value: string) => void
  onNoteChange: (value: string) => void
  onSubmit: () => void
}

type PersonChipsProps = {
  label: string
  people: Person[]
  excludedIds: string[]
  selectedIds: string[]
  emptyText: string
  onToggle: (id: string) => void
}

function PersonChips({
  label,
  people,
  excludedIds,
  selectedIds,
  emptyText,
  onToggle,
}: PersonChipsProps) {
  const labelId = useId()
  const colors = getAvatarColors(people)
  const options = people.filter((person) => !excludedIds.includes(person.id))

  return (
    <div className="field" role="group" aria-labelledby={labelId}>
      <span className="field-label" id={labelId}>
        {label}
      </span>
      {options.length === 0 ? (
        <p className="hint">{emptyText}</p>
      ) : (
        <div className="chips">
          {options.map((person) => {
            const selected = selectedIds.includes(person.id)
            return (
              <button
                key={person.id}
                type="button"
                className="chip"
                aria-pressed={selected}
                title={person.name}
                onClick={() => onToggle(person.id)}
              >
                {selected ? (
                  <span className="avatar checked">
                    <Icon name="check" />
                  </span>
                ) : (
                  <Avatar name={person.name} color={colors.get(person.id)} />
                )}
                <span className="name">{person.name}</span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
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
  onTogglePayee,
  onAmountChange,
  onNoteChange,
  onSubmit,
}: EntryFormProps) {
  const t = useMessages()
  const noPeople = people.length === 0

  const missing = [
    payerIds.length === 0 && t.missingPayers,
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
        excludedIds={payeeId ? [payeeId] : []}
        selectedIds={payerIds}
        emptyText={noPeople ? t.needPeople : t.needAnotherPerson}
        onToggle={onTogglePayer}
      />
      <PersonChips
        label={t.payee}
        people={people}
        excludedIds={payerIds}
        selectedIds={payeeId ? [payeeId] : []}
        emptyText={
          noPeople
            ? t.needPeople
            : people.length === 1
              ? t.needAnotherPerson
              : t.everyonePays
        }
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
