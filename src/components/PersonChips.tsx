import { useId } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { Avatar } from './Avatar'
import { Icon } from './Icon'

type PersonChipsProps = {
  label: string
  people: Person[]
  excludedIds?: string[]
  selectedIds: string[]
  emptyText?: string
  onToggle: (id: string) => void
}

export function PersonChips({
  label,
  people,
  excludedIds = [],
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
