
import { useState } from 'react'
import { Outlet, useNavigate, useParams } from 'react-router-dom'
import Sidebar from './Sidebar'

export default function AppLayout() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)
  const [sidebarMessage, setSidebarMessage] = useState(null)

  const navigate = useNavigate()
  const { conversationId } = useParams()

  function handleSelectConversation(conversation) {
    navigate(`/chat/${conversation._id}`, { state: { conversation } })
  }

  function handleMessageSent(message, id) {
    setSidebarMessage({ message, conversationId: id })
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-surface-subtle dark:bg-surface-dark">
      {/* Desktop sidebar */}
      <aside className="hidden w-[320px] shrink-0 border-r border-ink-faint/10 dark:border-white/5 md:block">
        <Sidebar
          activeConversationId={conversationId}
          onSelectConversation={handleSelectConversation}
          latestMessage={sidebarMessage}
        />
      </aside>

      {/* Mobile sidebar drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-black/40 animate-fade-in"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-[85%] max-w-sm animate-slide-in">
            <Sidebar
              activeConversationId={conversationId}
              onSelectConversation={handleSelectConversation}
              onClose={() => setIsMobileSidebarOpen(false)}
              latestMessage={sidebarMessage}
            />
          </div>
        </div>
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        <Outlet
          context={{
            openMobileSidebar: () => setIsMobileSidebarOpen(true),
            onSidebarMessageSent: handleMessageSent,
          }}
        />
      </main>
    </div>
  )
}
