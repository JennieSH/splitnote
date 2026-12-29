import type { Person } from './backup'

const normalize = (name: string) => name.trim().normalize('NFC').toLowerCase()

/** 找出同名的人；忽略前後空白與英文大小寫。 */
export const findSameName = (people: Person[], name: string) =>
  people.find((person) => normalize(person.name) === normalize(name))
