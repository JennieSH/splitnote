import { describe, expect, it } from 'vitest'
import { splitAmount } from './split'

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
