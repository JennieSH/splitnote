import { describe, expect, it } from 'vitest'
import { splitAmong, splitAmount } from './split'

describe('splitAmount', () => {
  it('splits evenly when the total divides exactly', () => {
    expect(splitAmount(600, 3)).toEqual([200, 200, 200])
  })

  it('gives leftover cents to the first people', () => {
    expect(splitAmount(100, 3)).toEqual([33.34, 33.33, 33.33])
    expect(splitAmount(200, 3)).toEqual([66.67, 66.67, 66.66])
  })

  it('keeps the whole amount for one person', () => {
    expect(splitAmount(450, 1)).toEqual([450])
  })

  it('always adds up to the total, with shares at most one cent apart', () => {
    for (const total of [1, 2, 7, 100, 999, 1000, 123457]) {
      for (let count = 1; count <= 30; count += 1) {
        const cents = splitAmount(total, count).map((share) =>
          Math.round(share * 100)
        )
        expect(cents).toHaveLength(count)
        expect(cents.reduce((sum, value) => sum + value, 0)).toBe(total * 100)
        expect(Math.max(...cents) - Math.min(...cents)).toBeLessThanOrEqual(1)
      }
    }
  })
})

describe('splitAmong', () => {
  it('counts the payee in the split without charging them', () => {
    expect(splitAmong(900, ['a', 'b', 'c'], 'a')).toEqual([
      { id: 'b', amount: 300 },
      { id: 'c', amount: 300 },
    ])
  })

  it('splits only between the others when the payee is not included', () => {
    expect(splitAmong(900, ['b', 'c'], 'a')).toEqual([
      { id: 'b', amount: 450 },
      { id: 'c', amount: 450 },
    ])
  })

  it('keeps each share when the total does not divide exactly', () => {
    expect(splitAmong(100, ['a', 'b', 'c'], 'a')).toEqual([
      { id: 'b', amount: 33.33 },
      { id: 'c', amount: 33.33 },
    ])
    expect(splitAmong(100, ['a', 'b', 'c'], 'c')).toEqual([
      { id: 'a', amount: 33.34 },
      { id: 'b', amount: 33.33 },
    ])
  })
})
