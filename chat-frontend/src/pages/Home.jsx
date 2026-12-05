import { useOutletContext } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Home() {
  const { user } = useAuth()
  const { openMobileSidebar } = useOutletContext() || {}

  return (
    <div className="flex h-full flex-col">
      {/* Mobile-only top bar to reach the sidebar */}
      <div className="flex items-center justify-between border-b border-ink-faint/10 bg-surface px-4 py-3 dark:border-white/5 dark:bg-surface-dark-subtle md:hidden">
        <span className="font-display text-base font-semibold">Converse</span>
        <button
          type="button"
          onClick={openMobileSidebar}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted dark:text-ink-inverted/70 dark:hover:bg-surface-dark-muted"
          aria-label="Open conversations"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
            <path
              d="M4 9.5C4 6.46 6.46 4 9.5 4h5C17.54 4 20 6.46 20 9.5v3c0 3.04-2.46 5.5-5.5 5.5h-2.13l-3.62 3.4a.6.6 0 0 1-1.01-.44V17.7C5.96 17.1 4 14.78 4 12.5v-3Z"
              fill="currentColor"
            />
          </svg>
        </div>
        <h1 className="font-display text-xl font-semibold">
          {user?.name ? `Hey ${user.name.split(' ')[0]}, pick a conversation` : 'Pick a conversation'}
        </h1>
        <p className="max-w-sm text-sm text-ink-faint">
          Choose someone from the sidebar to view your conversation, or search for a person to start a new one.
        </p>
        <button type="button" onClick={openMobileSidebar} className="btn-secondary mt-2 md:hidden">
          Browse conversations
        </button>
      </div>
    </div>
  )
}
