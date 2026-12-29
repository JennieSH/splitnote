import { useState } from 'react'
import type { Entry, Person } from '../backup'
import { blockImeSubmit } from '../dom'
import { parseEditedAmount, replaceSide, type EntryChanges } from '../edit'
import { useMessages } from '../i18n'
import { Dialog } from './Dialog'
import { PersonChips } from './PersonChips'

type EditEntryDialogProps = {
  entry: Entry
  people: Person[]
  fullScreen: boolean
  onSave: (changes: EntryChanges) => void
  onClose: () => void
}

export function EditEntryDialog({
  entry,
  people,
  fullScreen,
  onSave,
  onClose,
}: EditEntryDialogProps) {
  const t = useMessages()
  const [sides, setSides] = useState({
    fromId: entry.fromId,
    toId: entry.toId,
  })
  const [amountInput, setAmountInput] = useState(String(entry.amount))
  const [noteInput, setNoteInput] = useState(entry.note)
  const amount = parseEditedAmount(amountInput)

  return (
    <Dialog
      variant={fullScreen ? 'full' : 'confirm'}
      title={t.editTitle}
      onClose={onClose}
    >
      <form
        className="entry-form"
        noValidate
        onKeyDown={blockImeSubmit}
        onSubmit={(event) => {
          event.preventDefault()
          if (amount === null) return
          onSave({ ...sides, amount, note: noteInput.trim() })
        }}
      >
        <PersonChips
          label={t.payer}
          people={people}
          selectedIds={[sides.fromId]}
          onToggle={(id) => setSides(replaceSide(sides, 'fromId', id))}
        />
        <PersonChips
          label={t.payee}
          people={people}
          selectedIds={[sides.toId]}
          onToggle={(id) => setSides(replaceSide(sides, 'toId', id))}
        />
        <div className="field-pair">
          <label className="field">
            <span className="field-label">{t.amount}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={amountInput}
              aria-invalid={amount === null}
              onChange={(event) => setAmountInput(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field-label">{t.note}</span>
            <input
              type="text"
              placeholder={t.notePlaceholder}
              autoComplete="off"
              value={noteInput}
              onChange={(event) => setNoteInput(event.target.value)}
            />
          </label>
        </div>
        {amount === null && (
          <p className="hint" role="status">
            {t.invalidEditedAmount}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" className="button ghost" onClick={onClose}>
            {t.cancel}
          </button>
          <button
            type="submit"
            className="button primary"
            disabled={amount === null}
          >
            {t.save}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
