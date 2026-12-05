import { Toaster } from 'react-hot-toast'

export default function ToastProvider() {
  return (
    <Toaster
      position="top-center"
      gutter={8}
      toastOptions={{
        duration: 3500,
        className: '!bg-surface !text-ink dark:!bg-surface-dark-muted dark:!text-ink-inverted',
        style: {
          borderRadius: '10px',
          fontSize: '14px',
          padding: '10px 14px',
          boxShadow: '0 4px 16px rgba(16, 20, 24, 0.12)',
        },
        success: {
          iconTheme: { primary: '#0d9962', secondary: '#ffffff' },
        },
        error: {
          iconTheme: { primary: '#e11d48', secondary: '#ffffff' },
        },
      }}
    />
  )
}
