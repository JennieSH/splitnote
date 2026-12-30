import { createContext, useContext } from 'react'
import type { BackupErrorCode } from './backup'

/** notSaved：檔案沒問題，但寫入裝置失敗 */
export type ImportErrorCode = BackupErrorCode | 'unreadable' | 'notSaved'

export type Language = 'zh' | 'en'

const zh = {
  htmlLang: 'zh-Hant',
  appName: '分帳筆記',
  documentTitle: 'SplitNote 分帳筆記',
  switchToDark: '切換為深色模式',
  switchToLight: '切換為淺色模式',
  unknown: '未知',
  close: '關閉',
  cancel: '取消',

  mainNav: '主要功能',
  tabSettle: '結算',
  tabLedger: '帳務',
  settings: '設定',
  appearance: '外觀',
  themeSystem: '跟隨系統',
  themeLight: '淺色',
  themeDark: '深色',
  language: '語言',
  backupSection: '備份與匯出',
  today: '今天',
  yesterday: '昨天',
  unknownDate: '沒有日期',

  markPaid: '標記已付',
  paid: (from: string, to: string) => `${from}已付給${to}`,
  paidTitle: '記下這筆付款？',
  paidBody: (from: string, to: string, amount: string) =>
    `${from}付給${to} ${amount}。記下後會出現在帳務裡，之後可以改金額、備註或刪除。`,
  confirmPaid: '記為已付',
  editPaymentTitle: '編輯付款紀錄',
  editPaymentHint: '記錯人時，請刪除這筆再重新標記。',
  paidBy: '付款人',
  paidTo: '收款人',

  deleteThisEntry: '刪除',
  discardTitle: '放棄修改？',
  discardBody: '剛才的修改不會儲存。',
  keepEditing: '繼續編輯',
  discard: '放棄',

  data: '資料管理',
  dataWarning: '資料只存在這個裝置，',
  dataWarningLoss: '移除 App、清除瀏覽器資料或換裝置就會消失。',
  backup: '備份',
  lastBackup: (when: string) => `上次備份：${when}`,
  neverBackedUp: '從來沒有',
  checkBackupFile: '請到「檔案」或下載資料夾，確認備份檔有存到。',
  persistence: '持久儲存',
  persistenceStatus: {
    granted: '已允許',
    denied: '未允許',
    unknown: '無法確認',
  },
  persistenceHint: {
    granted: '系統不會自動清掉資料。',
    denied: '空間不足或太久沒開時可能清掉資料，請記得備份。',
    unknown: '這個瀏覽器沒有提供狀態，請記得備份。',
  },
  csvHint: '給 Google 試算表或 Excel 用，不能用來還原。',
  export: '匯出',
  clearHint: '刪除所有人員和帳務，並重設語言和外觀。清除前會再確認。',
  exportData: '立即備份',
  backupOverdue: '超過 30 天沒備份了。帳務只存在這個裝置，建議備份一份。',
  backupMissing: '你還沒備份過。帳務只存在這個裝置，建議備份一份。',
  importData: '從備份檔還原',
  exportCsv: '匯出 CSV',
  csvHeaders: ['日期', '誰要給', '給誰', '金額', '備註'],
  clearData: '清除所有資料',
  chooseFile: '選擇備份檔',
  importTitle: '從備份檔還原？',
  importFile: (file: string, when: string) => `「${file}」，備份時間：${when}`,
  importCurrent: '目前',
  importBackup: '備份檔',
  latestEntry: '最新一筆',
  noEntry: '沒有',
  importReplaces: '還原後會完全取代目前的資料，而且無法復原。',
  importSettings: '語言和外觀也會換成備份檔的設定。',
  confirmImport: '確認還原',
  imported: (people: number, entries: number) =>
    `已還原 ${people} 位人員、${entries} 筆帳務。`,
  importFailed: (reason: string) => `還原失敗：${reason}`,
  importErrors: {
    unreadable: '無法讀取檔案。',
    invalidJson: '檔案不是有效的 JSON 格式。',
    notBackup: '這不是 SplitNote 的備份檔。',
    unsupportedVersion: '不支援此備份檔的版本。',
    corrupted: '備份檔內容不完整或已損毀。',
    orphanedEntry: '備份檔中有帳務對應不到人員。',
    notSaved: '這個裝置存不下，可能是空間不足。原本的資料沒有變動。',
  } as Record<ImportErrorCode, string>,
  clearTitle: '清除所有資料？',
  clearBody: (people: number, entries: number) =>
    `會刪除 ${people} 位人員、${entries} 筆帳務，語言和外觀也會回到預設，而且無法復原。`,
  exportFirst: '先備份',
  clear: '清除',

  people: '人員',
  personName: '新增人員姓名',
  nameTaken: (name: string) => `已經有「${name}」了，請換個名字。`,
  add: '新增',
  addPerson: '新增人員',
  managePeople: '管理人員',
  peopleSummary: (count: number) => `${count} 人 · 管理`,
  remove: '移除',
  removePerson: (name: string) => `移除${name}`,
  removeTitle: (name: string) => `移除「${name}」？`,
  removeBody: (name: string, entries: number) =>
    entries > 0
      ? `會一併刪除與「${name}」有關的 ${entries} 筆帳務，且無法復原。`
      : `「${name}」沒有相關帳務，不會影響其他紀錄。`,
  intro: '先新增人員，再記錄「誰要給誰多少錢」，系統會即時算出誰該付給誰。',
  welcomeTitle: '先新增成員',
  welcomeBody: '加入人員後，就能記錄「誰要給誰多少錢」，並即時算出誰該付給誰。',
  noPeople: '還沒有成員，先新增第一位吧。',

  newEntry: '記一筆',
  payers: '誰要分攤（可複選）',
  everyone: '全體平分',
  splitOnSave: (count: number) =>
    `儲存後，這筆會換成 ${count} 筆，每人一筆；其他帳務不變。`,
  tooSmallToSplit: '金額太小，不夠分給每個人。',
  payee: '給誰',
  payeeWhoPaid: '給誰（先付錢的人）',
  total: '總金額',
  note: '備註（可選）',
  notePlaceholder: '例如：午餐、車資',
  addEntry: '新增帳務',
  needPeople: '請先新增人員。',
  needAnotherPerson: '請再新增一位人員。',
  missingPayers: '選擇誰要分攤',
  missingOthers: '再選一位分攤的人',
  missingPayee: '選擇給誰',
  missingAmount: '輸入金額',
  invalidAmount: '將金額改為大於 0 的整數',
  stillNeeded: (items: string[]) => `還需要：${items.join('、')}。`,
  splitEvenly: (count: number, share: string) =>
    `${count} 人均分，每人 ${share}`,
  splitUnevenly: (
    count: number,
    high: { count: number; share: string },
    low: { count: number; share: string }
  ) =>
    `${count} 人分攤：${high.count} 人 ${high.share}、${low.count} 人 ${low.share}`,
  ownShare: (name: string, share: string, rest: string) =>
    `${name}自己的 ${share} 不用給，可收回 ${rest}。`,

  ledger: '帳務紀錄',
  entryCount: (count: number) => `${count} 筆`,
  noEntries: '還沒有帳務紀錄，記下第一筆後會顯示在這裡。',
  noNote: '無備註',
  editEntry: (entry: string) => `編輯「${entry}」`,
  editTitle: '編輯帳務',
  payer: '誰要給',
  amount: '金額',
  invalidEditedAmount: '金額需大於 0，最多兩位小數。',
  save: '儲存',
  deleteEntry: (entry: string) => `刪除「${entry}」`,
  deleted: (entry: string) => `已刪除「${entry}」`,
  undo: '復原',

  transfers: '建議轉帳',
  transferCount: (count: number) => `${count} 筆轉帳即可結清`,
  allSettled: '所有人已結清。',
  transfersEmpty: '記下帳務後，這裡會算出誰該付給誰。',
  balances: '個人淨額',
  balancesEmpty: '新增人員後即可看到淨額。',
  settled: '結清',
  getsBack: (amount: string) => `可收回 ${amount}`,
  owes: (amount: string) => `需支付 ${amount}`,
}

export type Messages = typeof zh

const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`
const countPeople = (count: number) => plural(count, 'person', 'people')
const countEntries = (count: number) => plural(count, 'entry', 'entries')

const en: Messages = {
  htmlLang: 'en',
  appName: 'SplitNote',
  documentTitle: 'SplitNote',
  switchToDark: 'Switch to dark mode',
  switchToLight: 'Switch to light mode',
  unknown: 'Unknown',
  close: 'Close',
  cancel: 'Cancel',

  mainNav: 'Main',
  tabSettle: 'Settle up',
  tabLedger: 'Entries',
  settings: 'Settings',
  appearance: 'Appearance',
  themeSystem: 'System',
  themeLight: 'Light',
  themeDark: 'Dark',
  language: 'Language',
  backupSection: 'Backup and export',
  today: 'Today',
  yesterday: 'Yesterday',
  unknownDate: 'No date',

  markPaid: 'Mark as paid',
  paid: (from, to) => `${from} paid ${to}`,
  paidTitle: 'Record this payment?',
  paidBody: (from, to, amount) =>
    `${from} paid ${to} ${amount}. It will show up in Entries, where you can change the amount or note, or delete it.`,
  confirmPaid: 'Record payment',
  editPaymentTitle: 'Edit payment',
  editPaymentHint:
    'If the people are wrong, delete this payment and record it again.',
  paidBy: 'Paid by',
  paidTo: 'Paid to',

  deleteThisEntry: 'Delete',
  discardTitle: 'Discard changes?',
  discardBody: 'Your changes won’t be saved.',
  keepEditing: 'Keep editing',
  discard: 'Discard',

  data: 'Data',
  dataWarning: 'Your data is only on this device. ',
  dataWarningLoss:
    'Removing the app, clearing your browser data or changing devices deletes it.',
  backup: 'Backup',
  lastBackup: (when) => `Last backup: ${when}`,
  neverBackedUp: 'never',
  checkBackupFile:
    'Check that the backup file was saved, in Files or your downloads folder.',
  persistence: 'Persistent storage',
  persistenceStatus: {
    granted: 'Allowed',
    denied: 'Not allowed',
    unknown: 'Unknown',
  },
  persistenceHint: {
    granted: 'The system won’t clear your data on its own.',
    denied:
      'Your data may be cleared if space runs low or you don’t open the app for a while, so keep a backup.',
    unknown: 'This browser doesn’t report the status, so keep a backup.',
  },
  csvHint: 'For Google Sheets or Excel. Can’t be used to restore.',
  export: 'Export',
  clearHint:
    'Deletes everyone and all entries, and resets language and appearance. You’ll be asked to confirm.',
  exportData: 'Back up now',
  backupOverdue:
    'It’s been over 30 days since your last backup. Your entries are only on this device, so it’s a good idea to back them up.',
  backupMissing:
    'You haven’t made a backup yet. Your entries are only on this device, so it’s a good idea to back them up.',
  importData: 'Restore backup',
  exportCsv: 'Export CSV',
  csvHeaders: ['Date', 'Who owes', 'Owed to', 'Amount', 'Note'],
  clearData: 'Clear all data',
  chooseFile: 'Choose a backup file',
  importTitle: 'Restore this backup?',
  importFile: (file, when) => `“${file}”, backed up: ${when}`,
  importCurrent: 'Current',
  importBackup: 'Backup',
  latestEntry: 'Latest entry',
  noEntry: 'None',
  importReplaces:
    'Restoring replaces all your current data, and can’t be undone.',
  importSettings: 'Language and appearance change to the backup’s settings.',
  confirmImport: 'Restore',
  imported: (people, entries) =>
    `Restored ${countPeople(people)} and ${countEntries(entries)}.`,
  importFailed: (reason) => `Restore failed: ${reason}`,
  importErrors: {
    unreadable: 'the file can’t be read.',
    invalidJson: 'the file isn’t valid JSON.',
    notBackup: 'this isn’t a SplitNote backup.',
    unsupportedVersion: 'this backup version isn’t supported.',
    corrupted: 'the backup is incomplete or damaged.',
    orphanedEntry: 'the backup has entries for people it doesn’t include.',
    notSaved:
      'this device couldn’t save it, possibly because it’s out of space. Your current data hasn’t changed.',
  },
  clearTitle: 'Clear all data?',
  clearBody: (people, entries) =>
    `This deletes ${countPeople(people)} and ${countEntries(entries)}, resets language and appearance, and can’t be undone.`,
  exportFirst: 'Back up first',
  clear: 'Clear',

  people: 'People',
  personName: 'Name',
  nameTaken: (name) => `${name} is already here. Try a different name.`,
  add: 'Add',
  addPerson: 'Add person',
  managePeople: 'Manage people',
  peopleSummary: (count) => `${countPeople(count)} · Manage`,
  remove: 'Remove',
  removePerson: (name) => `Remove ${name}`,
  removeTitle: (name) => `Remove ${name}?`,
  removeBody: (name, entries) =>
    entries > 0
      ? `This also deletes ${countEntries(entries)} involving ${name}, and can’t be undone.`
      : `${name} has no entries, so nothing else changes.`,
  intro:
    'Add people, then record who owes whom. SplitNote works out who should pay whom.',
  welcomeTitle: 'Add people first',
  welcomeBody:
    'Then record who owes whom, and SplitNote works out who should pay whom.',
  noPeople: 'No one here yet. Add the first person.',

  newEntry: 'New entry',
  payers: 'Split between (pick one or more)',
  everyone: 'Everyone',
  splitOnSave: (count) =>
    count === 1
      ? 'Saving updates this entry only. Other entries stay the same.'
      : `Saving replaces this entry with ${count}, one per person. Other entries stay the same.`,
  tooSmallToSplit: 'This amount is too small to split between everyone.',
  payee: 'Owed to',
  payeeWhoPaid: 'Owed to (who paid)',
  total: 'Total',
  note: 'Note (optional)',
  notePlaceholder: 'e.g. lunch, taxi',
  addEntry: 'Add entry',
  needPeople: 'Add people first.',
  needAnotherPerson: 'Add one more person.',
  missingPayers: 'who to split between',
  missingOthers: 'someone else to split with',
  missingPayee: 'who it’s owed to',
  missingAmount: 'an amount',
  invalidAmount: 'a whole amount above 0',
  stillNeeded: (items) => `Still needed: ${items.join(', ')}.`,
  splitEvenly: (count, share) => `Split ${count} ways, ${share} each`,
  splitUnevenly: (count, high, low) =>
    `Split ${count} ways: ${high.count} × ${high.share}, ${low.count} × ${low.share}`,
  ownShare: (name, share, rest) =>
    `${name}’s own ${share} is left out, so ${name} gets back ${rest}.`,

  ledger: 'Entries',
  entryCount: countEntries,
  noEntries: 'No entries yet. Your first one will show up here.',
  noNote: 'No note',
  editEntry: (entry) => `Edit “${entry}”`,
  editTitle: 'Edit entry',
  payer: 'Who owes',
  amount: 'Amount',
  invalidEditedAmount:
    'Enter an amount above 0, with up to two decimal places.',
  save: 'Save',
  deleteEntry: (entry) => `Delete “${entry}”`,
  deleted: (entry) => `Deleted “${entry}”`,
  undo: 'Undo',

  transfers: 'Suggested transfers',
  transferCount: (count) =>
    `${plural(count, 'transfer', 'transfers')} to settle up`,
  allSettled: 'Everyone is settled up.',
  transfersEmpty: 'Add entries to see who should pay whom.',
  balances: 'Balances',
  balancesEmpty: 'Add people to see their balances.',
  settled: 'Settled',
  getsBack: (amount) => `Gets back ${amount}`,
  owes: (amount) => `Owes ${amount}`,
}

export const MESSAGES: Record<Language, Messages> = { zh, en }

export const MessagesContext = createContext<Messages>(zh)

export const useMessages = () => useContext(MessagesContext)
