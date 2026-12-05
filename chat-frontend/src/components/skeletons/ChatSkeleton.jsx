function BubbleSkeleton({ align, width }) {
  return (
    <div className={`flex ${align === 'right' ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`h-9 ${width} rounded-2xl bg-surface-muted dark:bg-surface-dark-muted ${
          align === 'right' ? 'rounded-br-sm' : 'rounded-bl-sm'
        }`}
      />
    </div>
  )
}

export default function ChatSkeleton() {
  const rows = [
    { align: 'left', width: 'w-1/3' },
    { align: 'left', width: 'w-1/2' },
    { align: 'right', width: 'w-2/5' },
    { align: 'left', width: 'w-1/4' },
    { align: 'right', width: 'w-1/3' },
    { align: 'right', width: 'w-1/2' },
  ]

  return (
    <div className="flex flex-col gap-3 p-4 animate-pulse">
      {rows.map((row, i) => (
        <BubbleSkeleton key={i} {...row} />
      ))}
    </div>
  )
}
