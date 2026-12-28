const createFormatter = (digits: number) =>
  new Intl.NumberFormat('zh-TW', {
    style: 'currency',
    currency: 'TWD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })

const WHOLE = createFormatter(0)
const DECIMAL = createFormatter(2)

/** 整數金額不顯示小數，其餘固定兩位。 */
export const formatMoney = (value: number) => {
  const rounded = Math.round(value * 100) / 100
  return (Number.isInteger(rounded) ? WHOLE : DECIMAL).format(rounded)
}

/** 本地時間的「月/日」；日期無效時回傳空字串。 */
export const formatDate = (iso: string) => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime())
    ? ''
    : `${date.getMonth() + 1}/${date.getDate()}`
}
