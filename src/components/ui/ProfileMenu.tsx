import { ChevronDown, LogOut, User } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function ProfileMenu({
  open,
  onToggle,
  containerRef,
}: {
  open: boolean
  onToggle: () => void
  containerRef?: React.RefObject<HTMLDivElement | null>
}) {
  const navigate = useNavigate()
  const { user, logout: authLogout } = useAuth()

  const handleLogout = () => {
    authLogout()
    onToggle()
    void navigate('/', { replace: true })
  }

  const profileRoute =
    user?.role === 'admin'
      ? '/admin/profile'
      : user?.role === 'agent'
        ? '/agent/profile'
        : '/client/profile'

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className="flex items-center gap-2 px-2.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--overlay-hover)] transition-colors cursor-pointer"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <div className="w-7 h-7 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] grid place-items-center shrink-0">
          <User size={15} />
        </div>
        <div className="hidden sm:flex items-center gap-1.5">
          <span className="text-xs font-semibold truncate max-w-[110px]">
            {user?.firstName} {user?.lastName}
          </span>
          {user?.role && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent)] text-white font-semibold capitalize">
              {user.role}
            </span>
          )}
        </div>
        <ChevronDown size={14} className="text-[var(--text-muted)]" />
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-64 rounded-2xl dropdown-card p-3 z-50"
          role="menu"
          aria-label="Profile menu"
        >
          <div className="px-2 py-2">
            <div className="font-bold text-sm text-[var(--text)]">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="text-[var(--text-muted)] text-xs truncate">{user?.email}</div>
            {user?.role && (
              <div className="mt-1.5">
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] font-bold capitalize">
                  {user.role} Workspace
                </span>
              </div>
            )}
          </div>
          <div className="border-t border-[var(--border)] my-2" />
          <div className="flex items-center justify-between gap-2 px-1 py-1">
            <button
              type="button"
              className="btn-outline text-xs px-3 py-1.5 min-h-[36px] flex-1"
              onClick={() => {
                void navigate(profileRoute)
                onToggle()
              }}
            >
              Profile
            </button>
            <button
              type="button"
              className="btn-danger text-xs px-3 py-1.5 min-h-[36px] flex-1 cursor-pointer"
              onClick={handleLogout}
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
