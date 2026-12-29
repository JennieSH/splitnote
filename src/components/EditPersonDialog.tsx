import { useId, useState } from 'react'
import type { Person } from '../backup'
import { blockImeSubmit } from '../dom'
import { useMessages } from '../i18n'
import { findSameName } from '../people'
import { Dialog } from './Dialog'

type EditPersonDialogProps = {
  person: Person
  people: Person[]
  onSave: (name: string) => void
  onRemove: () => void
  onClose: () => void
}

export function EditPersonDialog({
  person,
  people,
  onSave,
  onRemove,
  onClose,
}: EditPersonDialogProps) {
  const t = useMessages()
  const errorId = useId()
  const [name, setName] = useState(person.name)
  // 按下儲存後才提示同名，避免打字途中閃現
  const [submitted, setSubmitted] = useState(false)
  const trimmed = name.trim()
  const sameName = findSameName(
    people.filter((item) => item.id !== person.id),
    trimmed
  )
  // 沒改名字時不檢查，匯入的同名人員才不會被擋住
  const taken = trimmed === person.name.trim() ? undefined : sameName
  const showError = submitted && taken !== undefined

  return (
    <Dialog title={t.editPersonTitle} onClose={onClose}>
      <form
        className="entry-form"
        onKeyDown={blockImeSubmit}
        onSubmit={(event) => {
          event.preventDefault()
          if (!trimmed) return
          if (taken) setSubmitted(true)
          else onSave(trimmed)
        }}
      >
        <label className="field">
          <span className="field-label">{t.name}</span>
          <input
            type="text"
            autoComplete="off"
            data-autofocus
            value={name}
            aria-invalid={showError}
            aria-describedby={showError ? errorId : undefined}
            onChange={(event) => {
              setName(event.target.value)
              setSubmitted(false)
            }}
          />
        </label>
        {showError && (
          <p className="error-text" id={errorId} role="alert">
            {t.nameTaken(taken.name)}
          </p>
        )}
        <div className="dialog-actions">
          <button
            type="button"
            className="button quiet danger-text push"
            onClick={onRemove}
          >
            {t.remove}
          </button>
          <button type="button" className="button ghost" onClick={onClose}>
            {t.cancel}
          </button>
          <button type="submit" className="button primary" disabled={!trimmed}>
            {t.save}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
