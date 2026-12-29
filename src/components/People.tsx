import { useId, useState } from 'react'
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
  /** 已存在的同名人員；有值時顯示提示 */
  takenName?: string
  onNameChange: (name: string) => void
  onAdd: () => void
}

type PeopleProps = AddPersonProps & {
  people: Person[]
  onEdit: (person: Person) => void
}

function AddPersonForm({
  name,
  takenName,
  onNameChange,
  onAdd,
  focusOn,
}: AddPersonProps & { focusOn?: 'mount' | 'dialog' }) {
  const t = useMessages()
  const errorId = useId()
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
        aria-invalid={takenName !== undefined}
        aria-describedby={takenName !== undefined ? errorId : undefined}
        autoComplete="off"
        autoFocus={focusOn === 'mount'}
        data-autofocus={focusOn === 'dialog' || undefined}
        value={name}
        onChange={(event) => onNameChange(event.target.value)}
      />
      <button type="submit" className="button primary">
        {t.add}
      </button>
      {takenName !== undefined && (
        <p className="field-error" id={errorId} role="alert">
          {t.nameTaken(takenName)}
        </p>
      )}
    </form>
  )
}

/** 桌面版：橫向人員列；新增時輸入框固定在名單上方，不隨人數移動 */
export function PeopleStrip({ people, onEdit, ...addProps }: PeopleProps) {
  const t = useMessages()
  const [adding, setAdding] = useState(false)
  const isEmpty = people.length === 0
  const colors = getAvatarColors(people)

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
      {(adding || isEmpty) && (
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
      )}
      {!isEmpty && (
        <ul className="people-chips">
          {people.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                className="person-chip"
                aria-label={t.editPerson(person.name)}
                title={person.name}
                onClick={() => onEdit(person)}
              >
                <Avatar name={person.name} color={colors.get(person.id)} />
                <span className="name">{person.name}</span>
                <Icon name="pencil" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!adding && !isEmpty && (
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
  onEdit,
  onRemove,
  onClose,
  ...addProps
}: PeopleProps & {
  onRemove: (person: Person) => void
  onClose: () => void
}) {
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
              <button
                type="button"
                className="entry-button"
                aria-label={t.editPerson(person.name)}
                onClick={() => onEdit(person)}
              >
                <Avatar name={person.name} color={colors.get(person.id)} />
                <span className="row-main">
                  {person.name} <Icon name="pencil" />
                </span>
              </button>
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
