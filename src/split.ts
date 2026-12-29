/** 以「分」為單位平分金額，除不盡的零頭由前幾位各多分 1 分，確保加總等於總額。 */
export const splitAmount = (total: number, count: number): number[] => {
  const totalCents = Math.round(total * 100)
  const base = Math.floor(totalCents / count)
  const leftover = totalCents - base * count
  return Array.from(
    { length: count },
    (_, index) => (base + (index < leftover ? 1 : 0)) / 100
  )
}

/** 依序平分給每個人；先付錢的人也在內時會算進人數，但不必付給自己。 */
export const splitAmong = (total: number, ids: string[], payeeId: string) => {
  const shares = splitAmount(total, ids.length)
  return ids
    .map((id, index) => ({ id, amount: shares[index] }))
    .filter(({ id }) => id !== payeeId)
}
