import { Mail, User, Shield, Globe } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useCurrency } from '../contexts/CurrencyContext'
import { PRODUCT_NAME } from '../shared/config'

export default function Profile() {
  const { user } = useAuth()
  const { currencyMeta } = useCurrency()

  return (
    <div className="max-w-3xl space-y-6">
      <div className="surface-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)] grid place-items-center shrink-0">
            <User size={28} />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-[var(--text)]">
                {user ? `${user.firstName} ${user.lastName}` : 'Demo User'}
              </h1>
              {user?.role && (
                <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent)] text-white text-xs font-semibold capitalize">
                  {user.role}
                </span>
              )}
            </div>
            <div className="text-[var(--text-muted)] text-sm flex items-center gap-2 mt-1">
              <Mail size={14} />
              <span className="truncate">{user?.email || 'user@terrax.ai'}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Globe size={13} /> Active Display Currency
            </div>
            <div className="font-bold text-[var(--text)] mt-1">{currencyMeta.label}</div>
          </div>
          <div className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]">
            <div className="text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Shield size={13} /> Permissions Granted
            </div>
            <div className="font-bold text-[var(--text)] mt-1">
              {user?.permissions.length || 0} Workspace Capabilities
            </div>
          </div>
        </div>
      </div>

      <div className="surface-card p-6">
        <h2 className="font-bold text-[var(--text)] mb-2">Workspace Environment</h2>
        <p className="text-[var(--text-secondary)] text-sm leading-relaxed">
          This {PRODUCT_NAME} profile supports instant multi-currency switching across USD ($), NGN (₦), and GBP (£) and adapts navigation based on your assigned role.
        </p>
      </div>
    </div>
  )
}
