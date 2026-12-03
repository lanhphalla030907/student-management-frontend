interface StudentAvatarProps {
  name: string
  photoUrl: string | null
}

function initialsFor(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase()
}

export function StudentAvatar({ name, photoUrl }: StudentAvatarProps) {
  if (photoUrl) {
    return (
      <img
        alt=""
        className="size-9 shrink-0 rounded-full object-cover"
        loading="lazy"
        src={photoUrl}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-medium text-primary"
    >
      {initialsFor(name)}
    </span>
  )
}
