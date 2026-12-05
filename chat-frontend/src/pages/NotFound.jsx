import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-surface-subtle px-6 text-center dark:bg-surface-dark">
      <p className="font-display text-5xl font-bold text-brand-600 dark:text-brand-400">404</p>
      <h1 className="text-lg font-semibold">Page not found</h1>
      <p className="max-w-sm text-sm text-ink-faint">The page you're looking for doesn't exist or may have moved.</p>
      <Link to="/" className="btn-primary mt-2">
        Back to chats
      </Link>
    </div>
  )
}
