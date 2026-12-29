import { describe, expect, it } from 'vitest'
import { findSameName } from './people'

describe('findSameName', () => {
  const people = [
    { id: '1', name: '小明' },
    { id: '2', name: 'Zoé' },
  ]

  it.each([
    ['小明', '1'],
    [' 小明 ', '1'],
    ['ZOÉ', '2'],
    ['Zoe\u0301', '2'],
  ])('matches %j', (name, id) => {
    expect(findSameName(people, name)?.id).toBe(id)
  })

  it('does not match names that only partly overlap', () => {
    expect(findSameName(people, '小明 A')).toBeUndefined()
    expect(findSameName(people, '小')).toBeUndefined()
    expect(findSameName(people, '')).toBeUndefined()
  })
})
