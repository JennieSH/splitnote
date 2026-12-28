import { useState } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import {
  blockImeSubmit,
  focusAfterUpdate,
  isImeKey,
  PEOPLE_HEADING_ID,
} from '../dom'
import { useMessages } from '../i18n'
import { Avatar } from './Avatar'
import { Dialog } from './Dialog'
import { Icon } from './Icon'

const ADD_BUTTON_ID = 'add-person'
const MAX_AVATARS = 6

type AddPersonProps = {
  name: string
  onNameChange: (name: string) => void
  onAdd: () => void
}

type PeopleProps = AddPersonProps & {
  people: Person[]
  onRemove: (person: Person) => void
}

function AddPersonForm({
  name,
  onNameChange,
  onAdd,
  focusOn,
}: AddPersonProps & { focusOn?: 'mount' | 'dialog' }) {
  const t = useMessages()
  return (
    <form
      className="add-person"
      onKeyDown={blockImeSubmit}
      onSubmit={(event) => {
        event.preventDefault()
        onAdd()
      }}
    >
      <input
        type="text"
        placeholder={t.personName}
        aria-label={t.personName}
        autoComplete="off"
        autoFocus={focusOn === 'mount'}
        data-autofocus={focusOn === 'dialog' || undefined}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
      />
      <button type="submit" className="button primary">
        {t.add}
      </button>
    </form>
  )
}

/** 桌面版：橫向人員列 */
export function PeopleStrip({ people, onRemove, ...addProps }: PeopleProps) {
  const t = useMessages()
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(false)
  const isEmpty = people.length === 0
  const colors = getAvatarColors(people)

  if (isEmpty && editing) setEditing(false)

  const closeAdding = () => {
    setAdding(false)
    addProps.onNameChange('')
    focusAfterUpdate(ADD_BUTTON_ID)
  }

  return (
    <section className="people-strip" aria-labelledby={PEOPLE_HEADING_ID}>
      <h2 id={PEOPLE_HEADING_ID} className="visually-hidden" tabIndex={-1}>
        {t.people}
      </h2>
      {!isEmpty && (
        <ul className="people-chips">
          {people.map((person) => (
            <li key={person.id} className="person-chip">
              <Avatar name={person.name} color={colors.get(person.id)} />
              <span className="name" title={person.name}>
                {person.name}
              </span>
              {editing && (
                <button
                  type="button"
                  className="icon-button"
                  aria-label={t.removePerson(person.name)}
                  onClick={() => onRemove(person)}
                >
                  <Icon name="close" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {adding || isEmpty ? (
        <div
          className="add-person-inline"
          onKeyDown={(event) => {
            if (event.key === 'Escape' && !isEmpty && !isImeKey(event)) {
              closeAdding()
            }
          }}
        >
          <AddPersonForm
            {...addProps}
            focusOn={adding ? 'mount' : undefined}
            onAdd={() => {
              // 新增第一位後仍保持開啟，方便連續輸入
              setAdding(true)
              addProps.onAdd()
            }}
          />
          {!isEmpty && (
            <button
              type="button"
              className="button ghost"
              onClick={closeAdding}
            >
              {t.done}
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          id={ADD_BUTTON_ID}
          className="add-chip"
          onClick={() => setAdding(true)}
        >
          <Icon name="plus" />
          {t.addPerson}
        </button>
      )}
      {!isEmpty && (
        <button
          type="button"
          className="button quiet"
          aria-pressed={editing}
          onClick={() => setEditing((prev) => !prev)}
        >
          {t.editPeople}
        </button>
      )}
      {isEmpty && <p className="hint">{t.intro}</p>}
    </section>
  )
}

/** 手機版：頭像列，點擊後開啟人員管理 */
export function PeopleSummary({
  people,
  onManage,
}: {
  people: Person[]
  onManage: () => void
}) {
  const t = useMessages()
  if (people.length === 0) {
    return (
      <section className="card welcome">
        <h2>{t.welcomeTitle}</h2>
        <p className="hint">{t.welcomeBody}</p>
        <button type="button" className="button primary" onClick={onManage}>
          <Icon name="plus" />
          {t.addPerson}
        </button>
      </section>
    )
  }

  const hiddenCount = people.length - MAX_AVATARS
  const colors = getAvatarColors(people)
  return (
    <button type="button" className="people-summary" onClick={onManage}>
      <span className="avatar-row">
        {people.slice(0, MAX_AVATARS).map((person) => (
          <Avatar
            key={person.id}
            name={person.name}
            color={colors.get(person.id)}
          />
        ))}
        {hiddenCount > 0 && (
          <span className="more" aria-hidden="true">
            +{hiddenCount}
          </span>
        )}
      </span>
      <span>{t.peopleSummary(people.length)}</span>
    </button>
  )
}

/** 手機版：人員管理 */
export function PeopleDialog({
  people,
  onRemove,
  onClose,
  ...addProps
}: PeopleProps & { onClose: () => void }) {
  const t = useMessages()
  const colors = getAvatarColors(people)
  return (
    <Dialog
      variant="full"
      title={t.managePeople}
      titleId={PEOPLE_HEADING_ID}
      onClose={onClose}
    >
      <AddPersonForm
        {...addProps}
        focusOn={people.length === 0 ? 'dialog' : undefined}
      />
      {people.length === 0 ? (
        <p className="empty">{t.noPeople}</p>
      ) : (
        <ul className="rows">
          {people.map((person) => (
            <li key={person.id} className="row">
              <Avatar name={person.name} color={colors.get(person.id)} />
              <span className="row-main">{person.name}</span>
              <button
                type="button"
                className="icon-button"
                aria-label={t.removePerson(person.name)}
                onClick={() => onRemove(person)}
              >
                <Icon name="trash" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Dialog>
  )
}
