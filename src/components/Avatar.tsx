type AvatarProps = {
  name: string
  /** 由 getAvatarColors 分配 */
  color?: string
}

/** 中文取最後一字（通常是名字），拉丁字母取字首。 */
const getInitial = (name: string) => {
  const chars = Array.from(name.trim())
  return /\p{Script=Latin}/u.test(chars[0] ?? '')
    ? chars[0].toUpperCase()
    : chars.at(-1)
}

export function Avatar({ name, color }: AvatarProps) {
  return (
    <span
      className="avatar"
      style={{ backgroundColor: color }}
      aria-hidden="true"
    >
      {getInitial(name)}
    </span>
  )
}
