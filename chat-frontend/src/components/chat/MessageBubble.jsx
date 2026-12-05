
import { formatTimestamp } from '../../utils/formatters'

export default function MessageBubble({ message, isOwn }) {
  const attachments = message.attachments || []

  function formatFileSize(bytes) {
    if (!bytes) return 'Unknown size'

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-bubble sm:max-w-[60%] ${
          isOwn
            ? 'rounded-br-sm bg-brand-600 text-white'
            : 'rounded-bl-sm bg-surface text-ink dark:bg-surface-dark-muted dark:text-ink-inverted'
        }`}
      >
        {message.content && (
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
            {message.content}
          </p>
        )}

        {attachments.map((file, index) => {
          const isImage = file.fileType?.startsWith('image/')

          return (
            <div key={file.publicId || index} className="mt-2">
              {isImage ? (
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <img
                    src={file.url}
                    alt={file.fileName || 'Shared image'}
                    className="max-h-72 max-w-full rounded-lg object-contain"
                    loading="lazy"
                  />
                </a>
              ) : (
                <a
                  href={file.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-3 rounded-lg p-3 ${
                    isOwn
                      ? 'bg-white/10 hover:bg-white/20'
                      : 'bg-black/5 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/10'
                  }`}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-black/10 dark:bg-white/10">
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M14 2v6h6M8 13h8M8 17h8"
                      />
                    </svg>
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {file.fileName}
                    </p>
                    <p className="text-xs opacity-70">
                      {formatFileSize(file.fileSize)}
                    </p>
                  </div>
                </a>
              )}
            </div>
          )
        })}

        <div className={`mt-1 flex items-center justify-end gap-1 text-[11px] ${isOwn ? 'text-white/70' : 'text-ink-faint'}`}>
          <span>{formatTimestamp(message.createdAt)}</span>

          {isOwn && (
            <span
              className={
                message.readBy?.length > 0
                  ? 'text-sky-300'
                  : 'text-white/70'
              }
            >
              {message.readBy?.length > 0 ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
