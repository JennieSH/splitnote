/** null 代表移除這個鍵 */
export type StorageChange = [key: string, value: string | null]

const write = (storage: Storage, [key, value]: StorageChange) =>
  value === null ? storage.removeItem(key) : storage.setItem(key, value)

/**
 * 全部寫入，或完全不變。localStorage 沒有 transaction，
 * 中途失敗（例如空間不足）時依相反順序改回原值，再丟出原本的錯誤。
 */
export const writeAll = (storage: Storage, changes: StorageChange[]) => {
  const undo: StorageChange[] = []
  try {
    for (const change of changes) {
      const previous = storage.getItem(change[0])
      write(storage, change)
      undo.unshift([change[0], previous])
    }
  } catch (error) {
    undo.forEach((change) => write(storage, change))
    throw error
  }
}
