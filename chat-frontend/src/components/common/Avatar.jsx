import { getInitials, getAvatarColor } from '../../utils/formatters'

const SIZE_MAP = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-2xl',
}

export default function Avatar({ name, src, size = 'md', isOnline, showStatus = false, className = '' }) {
  const sizeClasses = SIZE_MAP[size] || SIZE_MAP.md

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {src ? (
        <img
          src={src}
          alt={name || 'User avatar'}
          className={`${sizeClasses} rounded-full object-cover ring-2 ring-surface dark:ring-surface-dark`}
        />
      ) : (
        <div
          className={`${sizeClasses} ${getAvatarColor(
            name || ''
          )} flex items-center justify-center rounded-full font-semibold text-white ring-2 ring-surface dark:ring-surface-dark`}
          aria-hidden="true"
        >
          {getInitials(name)}
        </div>
      )}

      {showStatus && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 block h-3 w-3 rounded-full ring-2 ring-surface dark:ring-surface-dark ${
            isOnline ? 'bg-brand-500' : 'bg-ink-faint/60'
          }`}
        >
          {isOnline && (
            <span className="absolute inset-0 animate-pulse-fast rounded-full bg-brand-400 opacity-75" />
          )}
        </span>
      )}
    </div>
  )
}
