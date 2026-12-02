import { useState } from 'react'
import { User, Mail, Phone, MapPin, Building, Save, Bell, Shield, Palette } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { COMPANY_NAME } from '../../shared/config'
import ThemeToggle from '../../components/ui/ThemeToggle'
import CurrencySwitcher from '../../components/ui/CurrencySwitcher'
import toast from 'react-hot-toast'

export default function AgentSettings() {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'security' | 'appearance'>('profile')
  const [fullName, setFullName] = useState(user ? `${user.firstName} ${user.lastName}` : 'Elena Vance')
  const [email, setEmail] = useState(user?.email || 'agent@demo.com')
  const [phone, setPhone] = useState('+234 800 837 7290')
  const [location, setLocation] = useState('Ikoyi, Lagos')
  const [agencyName, setAgencyName] = useState(COMPANY_NAME)

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    viewingReminders: true,
    weeklyReports: true,
  })
  const [twoFactor, setTwoFactor] = useState(false)

  const handleSave = () => {
    const parts = fullName.trim().split(/\s+/)
    updateUser({
      firstName: parts[0] || user?.firstName,
      lastName: parts.slice(1).join(' ') || user?.lastName,
      email: email.trim(),
    })
    toast.success('Settings saved')
  }

  const tabs = [
    { id: 'profile' as const, name: 'Profile', icon: User },
    { id: 'notifications' as const, name: 'Notifications', icon: Bell },
    { id: 'security' as const, name: 'Security', icon: Shield },
    { id: 'appearance' as const, name: 'Appearance', icon: Palette },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Advisor Settings
          </h1>
          <p className="text-sm text-[var(--text-muted)]">Manage your profile, alerts, and workspace theme.</p>
        </div>
        <button type="button" onClick={handleSave} className="btn-primary text-xs px-5 self-start sm:self-auto">
          <Save size={15} /> Save Changes
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="surface-card p-3 space-y-1 self-start">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--overlay-hover)] hover:text-[var(--text)]'
              }`}
            >
              <tab.icon size={17} />
              <span>{tab.name}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-3 surface-card p-6 space-y-5">
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Email</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Phone</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">District</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[var(--text-muted)] mb-1">Agency</label>
                <div className="relative">
                  <Building size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
                  <input
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-3">
              {Object.entries(notifications).map(([key, val]) => (
                <label
                  key={key}
                  className="flex items-center justify-between p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer"
                >
                  <span className="text-sm font-semibold text-[var(--text)] capitalize">
                    {key.replace(/([A-Z])/g, ' $1')}
                  </span>
                  <input
                    type="checkbox"
                    checked={val}
                    onChange={() => setNotifications((p) => ({ ...p, [key]: !val }))}
                    className="w-4 h-4 accent-[var(--accent)]"
                  />
                </label>
              ))}
            </div>
          )}

          {activeTab === 'security' && (
            <label className="flex items-center justify-between p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] cursor-pointer">
              <div>
                <div className="text-sm font-semibold text-[var(--text)]">Two-Factor Verification</div>
                <div className="text-xs text-[var(--text-muted)]">Require additional verification for contract signing</div>
              </div>
              <input
                type="checkbox"
                checked={twoFactor}
                onChange={() => setTwoFactor((v) => !v)}
                className="w-4 h-4 accent-[var(--accent)]"
              />
            </label>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
                <span className="text-sm font-semibold text-[var(--text)]">Theme Mode</span>
                <ThemeToggle showLabel />
              </div>
              <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
                <span className="text-sm font-semibold text-[var(--text)]">Display Currency</span>
                <CurrencySwitcher compact />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
