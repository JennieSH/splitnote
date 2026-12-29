import { describe, expect, it } from 'vitest'
import type { Entry } from './backup'
import { parseEditedAmount, replaceSide, splitEntry, updateEntry } from './edit'

describe('parseEditedAmount', () => {
  it('accepts whole amounts and up to two decimals', () => {
    expect(parseEditedAmount('450')).toBe(450)
    expect(parseEditedAmount('333.34')).toBe(333.34)
    expect(parseEditedAmount('0.5')).toBe(0.5)
  })

  it.each(['', '0', '0.00', '-5', '1.234', '1e3', 'abc', '9'.repeat(400)])(
    'rejects %j',
    (input) => {
      expect(parseEditedAmount(input)).toBeNull()
    }
  )
})

describe('replaceSide', () => {
  const sides = { fromId: 'a', toId: 'b' }

  it('replaces one side and keeps the other', () => {
    expect(replaceSide(sides, 'fromId', 'c')).toEqual({
      fromId: 'c',
      toId: 'b',
    })
    expect(replaceSide(sides, 'toId', 'c')).toEqual({ fromId: 'a', toId: 'c' })
  })

  it('swaps both when the other person is picked', () => {
    const swapped = { fromId: 'b', toId: 'a' }
    expect(replaceSide(sides, 'fromId', 'b')).toEqual(swapped)
    expect(replaceSide(sides, 'toId', 'a')).toEqual(swapped)
  })

  it('changes nothing when the same person is picked again', () => {
    expect(replaceSide(sides, 'fromId', 'a')).toEqual(sides)
  })
})

describe('updateEntry', () => {
  const entry = (id: string): Entry => ({
    id,
    fromId: 'a',
    toId: 'b',
    amount: 100,
    note: 'lunch',
    createdAt: '2026-01-01T00:00:00.000Z',
  })
  const changes = { fromId: 'b', toId: 'a', amount: 33.34, note: '' }

  it('updates only the matching entry, keeping its date and position', () => {
    const entries = [entry('1'), entry('2'), entry('3')]
    expect(updateEntry(entries, '2', changes)).toEqual([
      entry('1'),
      { ...entry('2'), ...changes },
      entry('3'),
    ])
    expect(entries[1]).toEqual(entry('2'))
  })
})

describe('splitEntry', () => {
  const entry = (id: string): Entry => ({
    id,
    fromId: 'a',
    toId: 'b',
    amount: 100,
    note: 'lunch',
    createdAt: '2026-01-01T00:00:00.000Z',
  })
  const changes = { toId: 'b', amount: 100, note: 'dinner' }

  it('replaces the entry in place with one share per person', () => {
    let count = 0
    const entries = [entry('1'), entry('2'), entry('3')]
    const share = (id: string, fromId: string, amount: number) => ({
      ...entry(id),
      fromId,
      amount,
      note: 'dinner',
    })
    expect(
      splitEntry(entries, '2', changes, ['a', 'b', 'c'], () => `new${count++}`)
    ).toEqual([
      entry('1'),
      share('2', 'a', 33.34),
      share('new0', 'c', 33.33),
      entry('3'),
    ])
  })
})
