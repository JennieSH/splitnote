import { useMessages } from '../i18n'
import { Icon } from './Icon'

export type Tab = 'settle' | 'ledger'

type BottomNavProps = {
  tab: Tab
  onChange: (tab: Tab) => void
  onAdd: () => void
}

/** 手機版：底部導覽，中間為記一筆 */
export function BottomNav({ tab, onChange, onAdd }: BottomNavProps) {
  const t = useMessages()
  const renderTab = (value: Tab, icon: 'settle' | 'list', label: string) => (
    <button
      type="button"
      className="nav-tab"
      aria-current={tab === value ? 'page' : undefined}
      onClick={() => onChange(value)}
    >
      <Icon name={icon} />
      {label}
    </button>
  )
  return (
    <nav className="bottom-nav" aria-label={t.mainNav}>
      {renderTab('ledger', 'list', t.tabLedger)}
      <button
        type="button"
        className="nav-add"
        aria-label={t.newEntry}
        onClick={onAdd}
      >
        <Icon name="plus" />
      </button>
      {renderTab('settle', 'settle', t.tabSettle)}
    </nav>
  )
}
