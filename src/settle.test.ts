import { describe, expect, it } from 'vitest'
import type { Entry, Person } from './backup'
import { calculateBalances, calculateSettlements } from './settle'
import { splitAmount } from './split'

const createPeople = (...ids: string[]): Person[] =>
  ids.map((id) => ({ id, name: id }))

let nextId = 0
const createEntry = (fromId: string, toId: string, amount: number): Entry => ({
  id: String((nextId += 1)),
  fromId,
  toId,
  amount,
  note: '',
  createdAt: '2026-01-01T00:00:00.000Z',
})

describe('calculateBalances', () => {
  it('starts everyone at zero', () => {
    expect([...calculateBalances(createPeople('a', 'b'), [])]).toEqual([
      ['a', 0],
      ['b', 0],
    ])
  })

  it('subtracts from the person who owes and adds to the person owed', () => {
    const balances = calculateBalances(createPeople('a', 'b', 'c'), [
      createEntry('b', 'a', 450),
      createEntry('c', 'a', 450),
      createEntry('a', 'c', 320),
    ])
    expect(Object.fromEntries(balances)).toEqual({
      a: 58000,
      b: -45000,
      c: -13000,
    })
  })

  it('settles a debt once a payment is recorded the other way round', () => {
    const balances = calculateBalances(createPeople('a', 'b'), [
      { ...createEntry('a', 'b', 33.34), kind: 'payment' },
      createEntry('b', 'a', 33.34),
    ])
    expect([...balances.values()]).toEqual([0, 0])
    expect(calculateSettlements(balances)).toEqual([])
  })

  it('adds decimal amounts without rounding errors', () => {
    const balances = calculateBalances(createPeople('a', 'b'), [
      createEntry('b', 'a', 0.1),
      createEntry('b', 'a', 0.2),
      createEntry('b', 'a', 33.34),
    ])
    expect(balances.get('a')).toBe(3364)
  })
})

describe('calculateSettlements', () => {
  it('needs no transfers when everyone is settled', () => {
    expect(calculateSettlements(new Map([['a', 0]]))).toEqual([])
    const people = createPeople('a', 'b')
    const entries = [createEntry('a', 'b', 100), createEntry('b', 'a', 100)]
    expect(calculateSettlements(calculateBalances(people, entries))).toEqual([])
  })

  it('matches the largest debts first', () => {
    const balances = new Map([
      ['a', 103000],
      ['b', -27000],
      ['c', -13000],
      ['d', -63000],
    ])
    expect(calculateSettlements(balances)).toEqual([
      { fromId: 'd', toId: 'a', amount: 63000 },
      { fromId: 'b', toId: 'a', amount: 27000 },
      { fromId: 'c', toId: 'a', amount: 13000 },
    ])
  })

  it('skips the middle person in a chain of debts', () => {
    const balances = calculateBalances(createPeople('a', 'b', 'c'), [
      createEntry('a', 'b', 100),
      createEntry('b', 'c', 100),
    ])
    expect(calculateSettlements(balances)).toEqual([
      { fromId: 'a', toId: 'c', amount: 10000 },
    ])
  })

  it('does not change the balances it is given', () => {
    const balances = new Map([
      ['a', 500],
      ['b', -500],
    ])
    calculateSettlements(balances)
    expect(Object.fromEntries(balances)).toEqual({ a: 500, b: -500 })
  })

  it('settles everyone exactly for many generated groups', () => {
    // 固定種子的亂數，每次執行的資料都相同
    let seed = 42
    const random = (max: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return Math.floor((seed / 2147483648) * max)
    }

    for (let round = 0; round < 200; round += 1) {
      const ids = Array.from({ length: 2 + random(8) }, (_, i) => `p${i}`)
      const entries = Array.from({ length: 1 + random(12) }).flatMap(() => {
        const toId = ids[random(ids.length)]
        const others = ids.filter((id) => id !== toId)
        const payers = others.slice(0, 1 + random(others.length))
        const shares = splitAmount(1 + random(5000), payers.length)
        return payers.map((id, i) => createEntry(id, toId, shares[i]))
      })

      const balances = calculateBalances(createPeople(...ids), entries)
      expect([...balances.values()].reduce((a, b) => a + b, 0)).toBe(0)

      const transfers = calculateSettlements(balances)
      expect(transfers.length).toBeLessThan(ids.length)
      for (const { fromId, toId, amount } of transfers) {
        expect(amount).toBeGreaterThan(0)
        balances.set(fromId, balances.get(fromId)! + amount)
        balances.set(toId, balances.get(toId)! - amount)
      }
      expect([...balances.values()].every((value) => value === 0)).toBe(true)
    }
  })
})
