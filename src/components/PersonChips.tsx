import { useId } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { Avatar } from './Avatar'
import { Icon } from './Icon'

type PersonChipsProps = {
  label: string
  people: Person[]
  selectedIds: string[]
  /** 有值時以說明文字取代選項 */
  emptyText?: string
  /** 一次全選或全部取消 */
  everyone?: { label: string; onToggle: () => void }
  /** 只顯示目前的選擇，不能更改 */
  disabled?: boolean
  onToggle: (id: string) => void
}

export function PersonChips({
  label,
  people,
  selectedIds,
  emptyText,
  everyone,
  disabled,
  onToggle,
}: PersonChipsProps) {
  const labelId = useId()
  const colors = getAvatarColors(people)
  const allSelected = people.every((person) => selectedIds.includes(person.id))

  return (
    <div className="field" role="group" aria-labelledby={labelId}>
      <span className="field-label" id={labelId}>
        {label}
      </span>
      {emptyText ? (
        <p className="hint">{emptyText}</p>
      ) : (
        <div className="chips">
          {everyone && (
            <button
              type="button"
              className="chip"
              aria-pressed={allSelected}
              onClick={everyone.onToggle}
            >
              <span className={`avatar ${allSelected ? 'checked' : ''}`}>
                <Icon name={allSelected ? 'check' : 'people'} />
              </span>
              {everyone.label}
            </button>
          )}
          {people.map((person) => {
            const selected = selectedIds.includes(person.id)
            return (
              <button
                key={person.id}
                type="button"
                className="chip"
                aria-pressed={selected}
                disabled={disabled}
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
