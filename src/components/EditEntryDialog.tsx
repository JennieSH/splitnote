import { useState } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Entry, Person } from '../backup'
import { blockImeSubmit } from '../dom'
import { parseEditedAmount, replaceSide, type EntryChanges } from '../edit'
import { useMessages } from '../i18n'
import { useIsMobile } from '../useIsMobile'
import { Avatar } from './Avatar'
import { Dialog } from './Dialog'
import { PersonChips } from './PersonChips'
import { SplitLine } from './SplitLine'

type EditEntryDialogProps = {
  entry: Entry
  people: Person[]
  onSave: (changes: EntryChanges) => void
  /** 改成全體平分，金額為總額 */
  onSplit: (changes: Omit<EntryChanges, 'fromId'>) => void
  /** 手機版的刪除按鈕；桌面版在列表上刪除 */
  onRemove: () => void
  onClose: () => void
}

export function EditEntryDialog({
  entry,
  people,
  onSave,
  onSplit,
  onRemove,
  onClose,
}: EditEntryDialogProps) {
  const t = useMessages()
  const [sides, setSides] = useState({
    fromId: entry.fromId,
    toId: entry.toId,
  })
  const [splitAll, setSplitAll] = useState(false)
  const [amountInput, setAmountInput] = useState(String(entry.amount))
  const [noteInput, setNoteInput] = useState(entry.note)
  const [discardOpen, setDiscardOpen] = useState(false)
  const isMobile = useIsMobile()
  const amount = parseEditedAmount(amountInput)
  const isPayment = entry.kind === 'payment'
  const peopleIds = people.map((person) => person.id)
  // 每人至少要分到 0.01
  const isTooSmall =
    splitAll && amount !== null && Math.round(amount * 100) < people.length
  const isChanged =
    splitAll ||
    sides.fromId !== entry.fromId ||
    sides.toId !== entry.toId ||
    amountInput !== String(entry.amount) ||
    noteInput !== entry.note

  const colors = getAvatarColors(people)
  /** 外觀與選項相同，但只顯示、不能點 */
  const renderPerson = (id: string) => {
    const name = people.find((person) => person.id === id)?.name ?? t.unknown
    return (
      <span className="chip static">
        <Avatar name={name} color={colors.get(id)} />
        <span className="name">{name}</span>
      </span>
    )
  }

  return (
    <Dialog
      title={isPayment ? t.editPaymentTitle : t.editTitle}
      closable={isMobile}
      // 面板容易不小心滑掉，改過內容時先確認
      shouldClose={() => {
        if (!isMobile || !isChanged) return true
        setDiscardOpen(true)
        return false
      }}
      onClose={onClose}
    >
      {(close) => (
        <>
          <form
            className="entry-form"
            noValidate
            onKeyDown={blockImeSubmit}
            onSubmit={(event) => {
              event.preventDefault()
              if (amount === null || isTooSmall) return
              const note = noteInput.trim()
              if (splitAll) onSplit({ toId: sides.toId, amount, note })
              else onSave({ ...sides, amount, note })
              close()
            }}
          >
            {isPayment ? (
              <>
                <dl className="payment-people">
                  <div>
                    <dt className="field-label">{t.paidBy}</dt>
                    <dd>{renderPerson(entry.toId)}</dd>
                  </div>
                  <div>
                    <dt className="field-label">{t.paidTo}</dt>
                    <dd>{renderPerson(entry.fromId)}</dd>
                  </div>
                </dl>
                <p className="hint">{t.editPaymentHint}</p>
              </>
            ) : (
              <>
                <PersonChips
                  label={t.payer}
                  people={people}
                  selectedIds={splitAll ? peopleIds : [sides.fromId]}
                  everyone={{
                    label: t.everyone,
                    onToggle: () => setSplitAll(!splitAll),
                  }}
                  onToggle={(id) => {
                    // 平分時點某個人，代表改回只有這個人要給
                    setSplitAll(false)
                    setSides(replaceSide(sides, 'fromId', id))
                  }}
                />
                <PersonChips
                  label={splitAll ? t.payeeWhoPaid : t.payee}
                  people={people}
                  selectedIds={[sides.toId]}
                  onToggle={(id) => setSides(replaceSide(sides, 'toId', id))}
                />
              </>
            )}
            <div className="field-pair">
              <label className="field">
                <span className="field-label">
                  {splitAll ? t.total : t.amount}
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  value={amountInput}
                  aria-invalid={amount === null || isTooSmall}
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
            {(amount === null || isTooSmall) && (
              <p className="hint" role="status">
                {isTooSmall ? t.tooSmallToSplit : t.invalidEditedAmount}
              </p>
            )}
            {splitAll && amount !== null && !isTooSmall && (
              <div role="status">
                <SplitLine
                  total={amount}
                  payerIds={peopleIds}
                  payee={people.find((person) => person.id === sides.toId)}
                />
                <p className="hint split-hint">
                  {t.splitOnSave(people.length - 1)}
                </p>
              </div>
            )}
            <div className="dialog-actions form-footer">
              {isMobile && (
                <button
                  type="button"
                  className="button quiet danger-text push"
                  onClick={() => close(onRemove)}
                >
                  {t.deleteThisEntry}
                </button>
              )}
              <button
                type="button"
                className="button ghost"
                onClick={() => close()}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="button primary"
                disabled={amount === null || isTooSmall}
              >
                {t.save}
              </button>
            </div>
          </form>
          {discardOpen && (
            <Dialog
              title={t.discardTitle}
              onClose={() => setDiscardOpen(false)}
            >
              {(closeDiscard) => (
                <>
                  <p>{t.discardBody}</p>
                  <div className="dialog-actions">
                    <button
                      type="button"
                      className="button ghost"
                      data-autofocus
                      onClick={() => closeDiscard()}
                    >
                      {t.keepEditing}
                    </button>
                    <button
                      type="button"
                      className="button danger"
                      onClick={() => closeDiscard(() => close())}
                    >
                      {t.discard}
                    </button>
                  </div>
                </>
              )}
            </Dialog>
          )}
        </>
      )}
    </Dialog>
  )
}
