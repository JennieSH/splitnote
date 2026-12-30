import { describe, expect, it } from 'vitest'
import { writeAll } from './storage'

/** 總字數超過 limit 時，像瀏覽器一樣拒絕寫入 */
const createStorage = (initial: Record<string, string>, limit = Infinity) => {
  const items = new Map(Object.entries(initial))
  const storage = {
    getItem: (key: string) => items.get(key) ?? null,
    removeItem: (key: string) => void items.delete(key),
    setItem: (key: string, value: string) => {
      const next = new Map(items).set(key, value)
      if ([...next.values()].join('').length > limit) throw new Error('quota')
      items.set(key, value)
    },
  } as Storage
  return { storage, read: () => Object.fromEntries(items) }
}

describe('writeAll', () => {
  it('writes and removes every key', () => {
    const { storage, read } = createStorage({ a: '1', b: '2', other: 'x' })
    writeAll(storage, [
      ['a', '9'],
      ['b', null],
      ['c', '3'],
    ])
    expect(read()).toEqual({ a: '9', c: '3', other: 'x' })
  })

  it('puts everything back when a later write fails', () => {
    const before = { a: '1111', b: '22' }
    const { storage, read } = createStorage(before, 6)
    expect(() =>
      writeAll(storage, [
        ['c', null],
        ['a', '1'],
        ['d', '4'],
        ['b', '22222222'],
      ])
    ).toThrow('quota')
    expect(read()).toEqual(before)
  })
})
