import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useAuth } from '../hooks/useAuth'
import Spinner from '../components/common/Spinner'
import ThemeToggle from '../components/common/ThemeToggle'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  function validate() {
    const next = {}
    if (!form.username.trim()) next.username = 'Name is required.'
    if (!form.email.trim()) next.email = 'Email is required.'
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Enter a valid email address.'
    if (!form.password) next.password = 'Password is required.'
    else if (form.password.length < 6) next.password = 'Use at least 6 characters.'
    if (form.confirmPassword !== form.password) next.confirmPassword = 'Passwords do not match.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setIsSubmitting(true)
    try {
      await register({ username: form.username.trim(), email: form.email.trim(), password: form.password })
      toast.success('Account created. Welcome!')
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(err?.message || 'Could not create your account.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleChange(field) {
    return (e) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-subtle px-4 py-10 dark:bg-surface-dark">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-2 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-panel">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 9.5C4 6.46 6.46 4 9.5 4h5C17.54 4 20 6.46 20 9.5v3c0 3.04-2.46 5.5-5.5 5.5h-2.13l-3.62 3.4a.6.6 0 0 1-1.01-.44V17.7C5.96 17.1 4 14.78 4 12.5v-3Z"
                fill="currentColor"
              />
            </svg>
          </div>
          <h1 className="font-display text-2xl font-semibold">Create your account</h1>
          <p className="text-sm text-ink-faint">Join and start chatting in seconds.</p>
        </div>

        <form onSubmit={handleSubmit} className="card-surface space-y-4 p-6" noValidate>
  <div>
    <label htmlFor="username" className="mb-1.5 block text-sm font-medium">
      Username
    </label>

    <input
      id="username"
      type="text"
      autoComplete="username"
      value={form.username}
      onChange={handleChange("username")}
      className="input-field"
      placeholder="anurag2055"
      aria-invalid={Boolean(errors.username)}
    />

    {errors.username && (
      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
        {errors.username}
      </p>
    )}
  </div>

  <div>
    <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
      Email
    </label>

    <input
      id="email"
      type="email"
      autoComplete="email"
      value={form.email}
      onChange={handleChange("email")}
      className="input-field"
      placeholder="you@example.com"
      aria-invalid={Boolean(errors.email)}
    />

    {errors.email && (
      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
        {errors.email}
      </p>
    )}
  </div>

  <div>
    <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
      Password
    </label>

    <input
      id="password"
      type="password"
      autoComplete="new-password"
      value={form.password}
      onChange={handleChange("password")}
      className="input-field"
      placeholder="At least 6 characters"
      aria-invalid={Boolean(errors.password)}
    />

    {errors.password && (
      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
        {errors.password}
      </p>
    )}
  </div>

  <div>
    <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium">
      Confirm Password
    </label>

    <input
      id="confirmPassword"
      type="password"
      autoComplete="new-password"
      value={form.confirmPassword}
      onChange={handleChange("confirmPassword")}
      className="input-field"
      placeholder="Re-enter your password"
      aria-invalid={Boolean(errors.confirmPassword)}
    />

    {errors.confirmPassword && (
      <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">
        {errors.confirmPassword}
      </p>
    )}
  </div>

  <button
    type="submit"
    disabled={isSubmitting}
    className="btn-primary w-full"
  >
    {isSubmitting && <Spinner size={16} />}
    {isSubmitting ? "Creating account..." : "Create Account"}
  </button>
</form>

        <p className="mt-6 text-center text-sm text-ink-faint">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline dark:text-brand-400">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
