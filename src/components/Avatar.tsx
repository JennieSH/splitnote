// 皆與白字對比 4.5:1 以上
const COLORS = [
  '#2f7265',
  '#a04a26',
  '#3d5f9b',
  '#8f3f70',
  '#75601a',
  '#5f4b9c',
  '#a83a45',
  '#23708a',
  '#4d6b26',
  '#6d4c3d',
]

type AvatarProps = {
  name: string
  /** 在人員清單中的位置，用來分配顏色 */
  index: number
}

export function Avatar({ name, index }: AvatarProps) {
  return (
    <span
      className="avatar"
      style={{ backgroundColor: COLORS[index % COLORS.length] }}
      aria-hidden="true"
    >
      {Array.from(name.trim()).at(-1)}
    </span>
  )
}
