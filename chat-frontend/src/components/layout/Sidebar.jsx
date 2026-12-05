import { useEffect, useMemo, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Avatar from '../common/Avatar'
import ThemeToggle from '../common/ThemeToggle'
import SidebarSkeleton from '../skeletons/SidebarSkeleton'
import { useAuth } from '../../hooks/useAuth'
import { useSocket } from '../../hooks/useSocket'
import { fetchConversations } from '../../api/chatApi'
import { searchUsers } from '../../api/userApi'
import { formatTimestamp } from '../../utils/formatters'
import { createOrOpenConversation } from "../../api/chatApi";

export default function Sidebar({
  activeConversationId,
  onSelectConversation,
  onClose,
  latestMessage,
}) {
  const { user, logout } = useAuth()
  const { onlineUserIds, socket, isConnected } = useSocket()
  const navigate = useNavigate()

  const [conversations, setConversations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)

  useEffect(() => {
    let isMounted = true
    async function loadConversations() {
      setIsLoading(true)
      try {
        const data = await fetchConversations()
        if (isMounted) setConversations(data?.chats ?? data ?? [])
      } catch (err) {
        toast.error(err?.message || 'Could not load conversations.')
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }
    loadConversations()
    return () => {
      isMounted = false
    }
  }, [])

  // Update sidebar when a new message arrives
useEffect(() => {
  if (!socket || !isConnected) return

  const handleNewMessage = ({ message }) => {
    const conversationId =
      message.conversation?._id || message.conversation

    setConversations((previousConversations) => {
      const updatedConversations = previousConversations.map(
        (conversation) => {
          if (String(conversation._id) !== String(conversationId)) {
            return conversation
          }

          return {
            ...conversation,
            lastMessage: {
              ...message,
              text:
                message.content ||
                (message.attachments?.length
                  ? `📎 ${message.attachments[0].fileName}`
                  : ''),
            },
          }
        }
      )

      // Move the updated conversation to the top
      const updatedIndex = updatedConversations.findIndex(
        (conversation) =>
          String(conversation._id) === String(conversationId)
      )

      if (updatedIndex === -1) return previousConversations

      const [updatedConversation] =
        updatedConversations.splice(updatedIndex, 1)

      return [updatedConversation, ...updatedConversations]
    })
  }

  socket.on('new-message', handleNewMessage)


  return () => {
    socket.off('new-message', handleNewMessage)
  }
}, [socket, isConnected])


  // Update sidebar for messages sent by the current user
useEffect(() => {
  if (!latestMessage?.message || !latestMessage?.conversationId) return

  const { message, conversationId } = latestMessage

  setConversations((previous) => {
    const updated = previous.map((conversation) => {
      if (String(conversation._id) !== String(conversationId)) {
        return conversation
      }

      return {
        ...conversation,
        lastMessage: {
          ...message,
          text:
            message.content ||
            (message.attachments?.length
              ? `📎 ${message.attachments[0].fileName}`
              : ''),
        },
      }
    })

    const index = updated.findIndex(
      (conversation) => String(conversation._id) === String(conversationId)
    )

    if (index === -1) return previous

    const [conversation] = updated.splice(index, 1)

    return [conversation, ...updated]
  })
}, [latestMessage])


  // Debounced user search
  useEffect(() => {
    if (!searchTerm.trim()) {
      setSearchResults([])
      return
    }
    setIsSearching(true)
    const handle = setTimeout(async () => {
      try {
        const data = await searchUsers(searchTerm.trim())
        setSearchResults(data?.users ?? data ?? [])
      } catch (err) {
        toast.error(err?.message || 'Search failed.')
      } finally {
        setIsSearching(false)
      }
    }, 350)
    return () => clearTimeout(handle)
  }, [searchTerm])

  const isShowingSearch = searchTerm.trim().length > 0

  const onlineSet = useMemo(() => new Set(onlineUserIds), [onlineUserIds])

  function handleSelectConversation(conversation) {
    onSelectConversation?.(conversation)
    onClose?.()
  }

 async function handleSelectSearchResult(foundUser) {
  try {
    const conversation = await createOrOpenConversation(foundUser._id)

    onSelectConversation?.(conversation)

    setSearchTerm("")
    onClose?.()
  } catch (err) {
    toast.error(err?.message || "Couldn't start conversation")
  }
}

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-full w-full flex-col bg-surface dark:bg-surface-dark-subtle">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-ink-faint/10 px-4 py-3 dark:border-white/5">
        <NavLink to="/profile" className="flex items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-surface-muted dark:hover:bg-surface-dark-muted">
          <Avatar name={user?.name} src={user?.avatar} size="sm" />
          <span className="max-w-[120px] truncate text-sm font-semibold">{user?.name || 'You'}</span>
        </NavLink>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <button
            type="button"
            onClick={handleLogout}
            title="Log out"
            aria-label="Log out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-surface-muted dark:text-ink-inverted/70 dark:hover:bg-surface-dark-muted"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 17l5-5-5-5" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 12H9" />
            </svg>
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="border-b border-ink-faint/10 p-3 dark:border-white/5">
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="11" cy="11" r="7" />
            <path strokeLinecap="round" d="M21 21l-4.3-4.3" />
          </svg>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search people"
            className="input-field pl-9"
            aria-label="Search users"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto">
        {isShowingSearch ? (
          <SearchResultsList
            results={searchResults}
            isSearching={isSearching}
            onlineSet={onlineSet}
            onSelect={handleSelectSearchResult}
          />
        ) : isLoading ? (
          <SidebarSkeleton />
        ) : conversations.length === 0 ? (
          <EmptyState />
        ) : (
          <ul role="list">
            {conversations.map((conversation) => {
              const participant = conversation.participant || conversation.user || {}
              const isActive = activeConversationId === conversation._id
              const isOnline = onlineSet.has(participant._id)
              return (
                <li key={conversation._id}>
                  <button
                    type="button"
                    onClick={() => handleSelectConversation(conversation)}
                    className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted dark:hover:bg-surface-dark-muted ${
                      isActive ? 'bg-brand-50 dark:bg-brand-950/40' : ''
                    }`}
                  >
                    <Avatar name={participant.name} src={participant.avatar} showStatus isOnline={isOnline} size="lg" />
                    <div className="flex-1 overflow-hidden">
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{participant.name || 'Unknown user'}</p>
                        {conversation.lastMessage?.createdAt && (
                          <span className="shrink-0 text-[11px] text-ink-faint">
                            {formatTimestamp(conversation.lastMessage.createdAt)}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-ink-faint">
                        {conversation.lastMessage?.text || 'No messages yet'}
                      </p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}

function SearchResultsList({ results, isSearching, onlineSet, onSelect }) {
  if (isSearching) {
    return <SidebarSkeleton count={3} />
  }
  if (results.length === 0) {
    return <p className="px-4 py-6 text-center text-sm text-ink-faint">No people found.</p>
  }
  return (
    <ul role="list">
      {results.map((foundUser) => (
        <li key={foundUser._id}>
          <button
            type="button"
            onClick={() => onSelect(foundUser)}
            className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-muted dark:hover:bg-surface-dark-muted"
          >
            <Avatar
              name={foundUser.name}
              src={foundUser.avatar}
              showStatus
              isOnline={onlineSet.has(foundUser._id)}
              size="lg"
            />
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-semibold">{foundUser.name}</p>
              <p className="truncate text-xs text-ink-faint">{foundUser.email}</p>
            </div>
          </button>
        </li>
      ))}
    </ul>
  )
}

function EmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-surface-muted dark:bg-surface-dark-muted">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ink-faint">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.38 8.38 0 0 1-1.9 5.4 8.5 8.5 0 0 1-12.3 1.6L3 21l2.5-3.8a8.5 8.5 0 0 1 1.5-12.3A8.38 8.38 0 0 1 12.5 3 8.5 8.5 0 0 1 21 11.5Z" />
        </svg>
      </div>
      <p className="text-sm font-medium text-ink-soft dark:text-ink-inverted/80">No conversations yet</p>
      <p className="text-xs text-ink-faint">Search for someone above to start chatting.</p>
    </div>
  )
}
