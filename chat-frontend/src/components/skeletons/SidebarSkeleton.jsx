function ConversationItemSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="h-11 w-11 shrink-0 rounded-full bg-surface-muted dark:bg-surface-dark-muted" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-2/3 rounded bg-surface-muted dark:bg-surface-dark-muted" />
        <div className="h-2.5 w-1/2 rounded bg-surface-muted dark:bg-surface-dark-muted" />
      </div>
    </div>
  )
}

export default function SidebarSkeleton({ count = 6 }) {
  return (
    <div className="animate-pulse divide-y divide-ink-faint/5 dark:divide-white/5">
      {Array.from({ length: count }).map((_, i) => (
        <ConversationItemSkeleton key={i} />
      ))}
    </div>
  )
}
