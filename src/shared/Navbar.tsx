import { useEffect, useRef, useState } from 'react'
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, LogOut, LayoutDashboard, User } from 'lucide-react'
import { TerraxLogo } from '../components/ui/TerraxLogo'
import { PRODUCT_NAME, getAssignedRoute } from './config'
import { useAuth } from '../contexts/AuthContext'
import CurrencySwitcher from '../components/ui/CurrencySwitcher'
import ThemeToggle from '../components/ui/ThemeToggle'

const publicNavLinks = [
  { to: '/', label: 'Home', end: true },
  { to: '/chat', label: 'AI Studio' },
  { to: '/support', label: 'FAQ' },
]

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLDivElement | null>(null)
  const firstLinkRef = useRef<HTMLAnchorElement | null>(null)
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const body = document.body
    if (open) {
      body.style.overflow = 'hidden'
      setTimeout(() => firstLinkRef.current?.focus(), 50)
    } else {
      body.style.overflow = ''
    }
    return () => {
      body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
      }
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
        if (focusables.length === 0) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024 && open) setOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [open])

  const dashboardRoute = user ? getAssignedRoute(user.role) : '/login'

  const handleLogout = () => {
    setOpen(false)
    logout()
    void navigate('/', { replace: true })
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[var(--border)] bg-[var(--nav-bg)] backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand Wordmark */}
        <Link to="/" className="inline-flex items-center gap-2 shrink-0 group">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#181715] dark:bg-white text-white dark:text-[#181715] shadow-xs group-hover:scale-105 transition-transform">
            <TerraxLogo size={17} />
          </span>
          <span className="font-display text-2xl font-extrabold tracking-tight uppercase text-[var(--accent)]">
            {PRODUCT_NAME}
          </span>
        </Link>

        {/* Center Navigation (Desktop) */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {publicNavLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `transition-colors py-1 ${
                  isActive
                    ? 'text-[var(--text)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Controls (Desktop) */}
        <div className="hidden lg:flex items-center gap-2.5 shrink-0">
          <CurrencySwitcher />
          <ThemeToggle />

          {isAuthenticated && user ? (
            <div className="flex items-center gap-2 pl-1">
              <Link to={dashboardRoute} className="btn-dark text-xs px-4 py-2 min-h-[40px]">
                <LayoutDashboard size={15} />
                <span>Dashboard</span>
              </Link>
              <Link
                to={user.role === 'client' ? '/client/profile' : `/${user.role}/profile`}
                aria-label="Profile"
                className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--overlay-hover)] transition-colors"
              >
                <User size={16} />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-1">
              <Link
                to="/register"
                className="px-3.5 py-2 text-sm font-semibold text-[var(--text)] hover:text-[var(--accent)] transition-colors"
              >
                Sign Up
              </Link>
              <Link to="/login" className="btn-dark text-sm px-5 py-2 min-h-[40px]">
                Log In
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Right Bar */}
        <div className="flex lg:hidden items-center gap-2">
          <CurrencySwitcher compact />
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-controls="mobile-menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:text-[var(--accent)] focus:outline-none cursor-pointer"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Overlay Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="lg:hidden fixed inset-0 top-16 z-50 bg-black/50 backdrop-blur-xs"
            onClick={(e) => {
              if (e.target === e.currentTarget) setOpen(false)
            }}
          >
            <motion.div
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              ref={panelRef}
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -12, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mx-4 mt-3 rounded-2xl dropdown-card p-4 shadow-2xl"
            >
              <div className="grid grid-cols-1 gap-1">
                {publicNavLinks.map((item, idx) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    ref={idx === 0 ? firstLinkRef : undefined}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                          : 'text-[var(--text)] hover:bg-[var(--overlay-hover)]'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>

              <div className="my-3 border-t border-[var(--border)]" />

              <div className="flex items-center justify-between px-1 mb-3">
                <span className="text-xs font-medium text-[var(--text-muted)]">Currency</span>
                <CurrencySwitcher />
              </div>

              {isAuthenticated && user ? (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to={dashboardRoute}
                    onClick={() => setOpen(false)}
                    className="btn-dark text-sm py-2.5"
                  >
                    <LayoutDashboard size={15} />
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="btn-danger text-sm py-2.5 cursor-pointer"
                  >
                    <LogOut size={15} />
                    Log Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/register"
                    onClick={() => setOpen(false)}
                    className="btn-outline text-sm py-2.5"
                  >
                    Sign Up
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setOpen(false)}
                    className="btn-dark text-sm py-2.5"
                  >
                    Log In
                  </Link>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
