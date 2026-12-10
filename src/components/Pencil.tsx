type Props = { label: string; onClick: () => void; light?: boolean; className?: string }

export function Pencil({ label, onClick, light, className = '' }: Props) {
  return (
    <button
      type="button"
      className={`pen ${className}`}
      style={light ? { color: '#c4cbd3' } : undefined}
      aria-label={`Изменить ${label}`}
      onClick={(e) => {
        e.stopPropagation()
        onClick()
      }}
    >
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
