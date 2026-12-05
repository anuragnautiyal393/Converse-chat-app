import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import toast from 'react-hot-toast'
import Avatar from '../components/common/Avatar'
import Spinner from '../components/common/Spinner'
import { useAuth } from '../hooks/useAuth'
import { useSocket } from '../hooks/useSocket'
import { updateProfile } from '../api/authApi'

export default function Profile() {
  const { user, updateUserLocal } = useAuth()
  const { isConnected } = useSocket()
  const navigate = useNavigate()
  const outletContext = useOutletContext()

  const [name, setName] = useState(user?.name || '')
  const [isSaving, setIsSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    setName(user?.name || '')
  }, [user?.name])

  const hasChanges = name.trim() !== (user?.name || '') && name.trim().length > 0

  async function handleSave(e) {
    e.preventDefault()
    if (!hasChanges) {
      setIsEditing(false)
      return
    }
    setIsSaving(true)
    try {
      const data = await updateProfile({ name: name.trim() })
      const nextUser = data?.user ?? data
      updateUserLocal(nextUser)
      toast.success('Profile updated.')
      setIsEditing(false)
    } catch (err) {
      toast.error(err?.message || 'Could not update your profile.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-ink-faint/10 bg-surface px-4 py-3 dark:border-white/5 dark:bg-surface-dark-subtle">
        <button
          type="button"
          onClick={() => navigate('/')}
          className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted dark:text-ink-inverted/70 dark:hover:bg-surface-dark-muted md:hidden"
          aria-label="Back"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <h1 className="font-display text-base font-semibold">Profile</h1>
        {outletContext?.openMobileSidebar && (
          <button
            type="button"
            onClick={outletContext.openMobileSidebar}
            className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-surface-muted dark:text-ink-inverted/70 dark:hover:bg-surface-dark-muted md:hidden"
            aria-label="Open conversations"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto max-w-md">
          <div className="card-surface p-6">
            <div className="flex flex-col items-center gap-3 border-b border-ink-faint/10 pb-6 dark:border-white/5">
              <Avatar name={user?.name} src={user?.avatar} size="xl" />
              <div className="text-center">
                <p className="font-display text-lg font-semibold">{user?.name}</p>
                <p className="text-sm text-ink-faint">{user?.email}</p>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                  isConnected
                    ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-400'
                    : 'bg-surface-muted text-ink-faint dark:bg-surface-dark-muted'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${isConnected ? 'bg-brand-500' : 'bg-ink-faint'}`} />
                {isConnected ? 'Online' : 'Offline'}
              </span>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-4">
              <div>
                <label htmlFor="profile-name" className="mb-1.5 block text-sm font-medium">
                  Display name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  disabled={!isEditing}
                  onChange={(e) => setName(e.target.value)}
                  className="input-field disabled:cursor-default disabled:bg-surface-subtle disabled:dark:bg-surface-dark"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium">Email</label>
                <input type="email" value={user?.email || ''} disabled className="input-field disabled:cursor-default disabled:bg-surface-subtle disabled:dark:bg-surface-dark" />
                <p className="mt-1 text-xs text-ink-faint">Email cannot be changed.</p>
              </div>

              {isEditing ? (
                <div className="flex gap-2">
                  <button type="submit" disabled={isSaving || !hasChanges} className="btn-primary flex-1">
                    {isSaving && <Spinner size={16} />}
                    {isSaving ? 'Saving…' : 'Save changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setName(user?.name || '')
                      setIsEditing(false)
                    }}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setIsEditing(true)} className="btn-secondary w-full">
                  Edit profile
                </button>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
