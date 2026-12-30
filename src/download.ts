const pad = (value: number) => String(value).padStart(2, '0')

/** 本地時間的 YYYY-MM-DD；日期無效時回傳空字串。 */
export const toDateString = (date: Date) =>
  Number.isNaN(date.getTime())
    ? ''
    : [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join(
        '-'
      )

/** 本地時間的 splitnote-backup-YYYYMMDD-HHmm.txt */
export const backupFileName = (date: Date) =>
  `splitnote-backup-${toDateString(date).replaceAll('-', '')}-${pad(date.getHours())}${pad(date.getMinutes())}.txt`

export const downloadFile = (file: File) => {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = file.name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/**
 * 手機用分享選單存檔，其他情況改用下載。使用者取消時回傳 false。
 * 需在按下按鈕時直接呼叫，中間若先等待其他工作，瀏覽器可能會擋下分享。
 */
export const saveFile = async (file: File): Promise<boolean> => {
  const isTouch = window.matchMedia('(pointer: coarse)').matches
  if (isTouch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return true
    } catch (error) {
      // InvalidStateError：分享選單已經開著，例如連按兩下
      const name = error instanceof DOMException ? error.name : ''
      if (name === 'AbortError' || name === 'InvalidStateError') return false
    }
  }
  downloadFile(file)
  return true
}
