import { useId } from 'react'
import { getAvatarColors } from '../avatarColors'
import type { Person } from '../backup'
import { blockImeSubmit, PEOPLE_HEADING_ID } from '../dom'
import { useMessages } from '../i18n'
import { Avatar } from './Avatar'
import { Dialog } from './Dialog'
import { Icon } from './Icon'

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
  onRemove: (person: Person) => void
}

function AddPersonForm({
  name,
  takenName,
  onNameChange,
  onAdd,
  autoFocus,
}: AddPersonProps & { autoFocus?: boolean }) {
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
        data-autofocus={autoFocus || undefined}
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

/** 桌面版：輸入框固定在上方，下面是人員列，點擊後確認移除 */
export function PeopleStrip({ people, onRemove, ...addProps }: PeopleProps) {
  const t = useMessages()
  const colors = getAvatarColors(people)

  return (
    <section className="people-strip" aria-labelledby={PEOPLE_HEADING_ID}>
      <h2 id={PEOPLE_HEADING_ID} className="visually-hidden" tabIndex={-1}>
        {t.people}
      </h2>
      <AddPersonForm {...addProps} />
      {people.length === 0 ? (
        <p className="hint">{t.intro}</p>
      ) : (
        <ul className="people-chips">
          {people.map((person) => (
            <li key={person.id}>
              <button
                type="button"
                className="person-chip"
                aria-label={t.removePerson(person.name)}
                title={t.removePerson(person.name)}
                onClick={() => onRemove(person)}
              >
                <Avatar name={person.name} color={colors.get(person.id)} />
                <span className="name">{person.name}</span>
                <Icon name="close" />
              </button>
            </li>
          ))}
        </ul>
      )}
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
      <AddPersonForm {...addProps} autoFocus={people.length === 0} />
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
