import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import CurrencySwitcher from '../components/ui/CurrencySwitcher'
import ThemeToggle from '../components/ui/ThemeToggle'
import toast from 'react-hot-toast'

export default function Settings() {
  const { user, updateUser } = useAuth()
  const [firstName, setFirstName] = useState(user?.firstName || '')
  const [lastName, setLastName] = useState(user?.lastName || '')
  const [email, setEmail] = useState(user?.email || '')
  const [emailNotifs, setEmailNotifs] = useState(true)
  const [autoAds, setAutoAds] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      toast.error('Please fill in your name and email.')
      return
    }
    updateUser({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
    })
    toast.success('Admin preferences saved.')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
          Platform Settings
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Manage appearance, default display currency, and your administrator profile.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-4">
          <h2 className="font-bold text-[var(--text)]">System Preferences</h2>
          <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
            <span className="text-sm text-[var(--text)]">Appearance Mode</span>
            <ThemeToggle showLabel />
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[var(--border)]">
            <span className="text-sm text-[var(--text)]">Display Currency</span>
            <CurrencySwitcher compact />
          </div>
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <span className="text-sm text-[var(--text)]">Email notifications</span>
            <input
              type="checkbox"
              checked={emailNotifs}
              onChange={(e) => setEmailNotifs(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]"
            />
          </label>
          <label className="flex items-center justify-between py-2 cursor-pointer">
            <span className="text-sm text-[var(--text)]">Auto-generate listing ads</span>
            <input
              type="checkbox"
              checked={autoAds}
              onChange={(e) => setAutoAds(e.target.checked)}
              className="w-4 h-4 accent-[var(--accent)]"
            />
          </label>
        </div>

        <form onSubmit={handleSave} className="surface-card p-6 space-y-4">
          <h2 className="font-bold text-[var(--text)]">Administrator Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="adm-fn" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                First Name
              </label>
              <input
                id="adm-fn"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                placeholder="First name"
              />
            </div>
            <div>
              <label htmlFor="adm-ln" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Last Name
              </label>
              <input
                id="adm-ln"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                placeholder="Last name"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="adm-em" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
                Email
              </label>
              <input
                id="adm-em"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                placeholder="Email"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="submit" className="btn-primary text-xs px-5">
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
