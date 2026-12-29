/** 與 public/favicon.svg 同一圖形；底色隨深淺色切換，深色背景上才看得清楚。 */
export function Logo() {
  return (
    <svg className="logo" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="15" fill="var(--accent)" />
      <path d="M30 11a18 18 0 0 0 0 36z" fill="var(--on-accent)" />
      <path d="M34 17a18 18 0 0 1 0 36z" fill="#b9c7b0" />
    </svg>
  )
}
