/** 本地時間的 YYYY-MM-DD；日期無效時回傳空字串。 */
export const toDateString = (date: Date) =>
  Number.isNaN(date.getTime())
    ? ''
    : [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
      ].join('-')

/** 下載成 splitnote-YYYY-MM-DD.副檔名 */
export const downloadFile = (
  content: string,
  type: string,
  extension: string
) => {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = `splitnote-${toDateString(new Date())}.${extension}`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
