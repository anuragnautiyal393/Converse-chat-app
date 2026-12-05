/**
 * Visual placeholder for "user is typing…". Not wired to any socket event
 * yet — render it conditionally once real typing events are implemented.
 */
export default function TypingIndicator({ name }) {
  return (
    <div className="flex items-end gap-2 animate-fade-in">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-surface-muted px-4 py-3 dark:bg-surface-dark-muted">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-ink-faint animate-typing-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
      {name && <span className="text-xs text-ink-faint">{name} is typing…</span>}
    </div>
  )
}
