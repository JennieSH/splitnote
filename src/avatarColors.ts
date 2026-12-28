import type { Person } from './backup'

/** 莫蘭迪色，皆與黑字對比 7:1 以上 */
const COLORS = [
  '#d9b8b5', // 乾燥玫瑰
  '#b9c7b0', // 鼠尾草
  '#afc0cf', // 霧藍
  '#ddcba8', // 沙
  '#c5b7d0', // 薰衣草灰
  '#d8af98', // 陶土
  '#a9c4c0', // 灰湖綠
  '#c6c29a', // 橄欖灰
  '#cda9b8', // 藕紫
  '#c2b5a8', // 灰褐
]

const hash = (id: string) => {
  let value = 0
  for (const char of id) value = (value * 31 + char.charCodeAt(0)) >>> 0
  return value
}

/**
 * 依 id 決定顏色，撞色時往後找還沒用過的，因此人數不超過色數時不會重複。
 * 新增人員不影響既有顏色；移除人員時，少數因撞色而順延的人可能換色。
 */
export const getAvatarColors = (people: Person[]): Map<string, string> => {
  const colors = new Map<string, string>()
  const used = new Set<number>()
  people.forEach(({ id }) => {
    if (used.size === COLORS.length) used.clear()
    let slot = hash(id) % COLORS.length
    while (used.has(slot)) slot = (slot + 1) % COLORS.length
    used.add(slot)
    colors.set(id, COLORS[slot])
  })
  return colors
}
