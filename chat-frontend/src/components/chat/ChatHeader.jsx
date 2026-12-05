import { useNavigate } from 'react-router-dom'
import Avatar from '../common/Avatar'


function formatLastSeen(lastSeen){
  if(!lastSeen) return 'Offline'

  const date=new Date(lastSeen)

  if(Number.isNaN(date.getTime())) return 'Offline'

  const now=new Date()
  const isToday=date.toDateString() === now.toDateString()

  const yesterday=new Date()
  yesterday.setDate(now.getDate()-1)

  const isYesterday=date.toDateString() === yesterday.toDateString()

  const time=date.toLocaleTimeString([],{
    hour:'numeric',
    minute:'2-digit',
  })

  if(isToday) return `Last seen today at ${time}`
  if(isYesterday) return `Last seen yesterday at ${time}`

  return `Last seen on ${date.toLocaleDateString()}`
}

export default function ChatHeader({ participant, isOnline, onOpenMenu }) {
  const navigate = useNavigate()
  const participantName = participant?.name || 'Unknown user'

  return (
    <div className="flex items-center gap-3 border-b border-ink-faint/10 bg-surface px-4 py-3 dark:border-white/5 dark:bg-surface-dark-subtle">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted dark:text-ink-inverted/70 dark:hover:bg-surface-dark-muted md:hidden"
        aria-label="Back to conversations"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      <Avatar
        name={participantName}
        src={participant?.avatar}
        showStatus
        isOnline={isOnline}
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">
          {participantName}
        </p>
        <p className="truncate text-xs text-ink-faint">
          {isOnline ? 'Online' : formatLastSeen(participant?.lastSeen)}
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenMenu}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted dark:text-ink-inverted/70 dark:hover:bg-surface-dark-muted md:hidden"
        aria-label="Open conversations"
        title="Open conversations"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  )
}

