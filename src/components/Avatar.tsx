type AvatarProps = {
  name: string
  /** 由 getAvatarColors 分配 */
  color?: string
}

export function Avatar({ name, color }: AvatarProps) {
  return (
    <span
      className="avatar"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {Array.from(name.trim()).at(-1)}
    </span>
  )
}
