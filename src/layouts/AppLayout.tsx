import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import type { TouchEvent as ReactTouchEvent } from 'react'
import { motion } from 'framer-motion'
import {
  Menu,
  X,
  ChevronLeft,
  Gauge,
  Building2,
  Users,
  UserCog,
  Megaphone,
  Bot,
  FileText,
  BarChart3,
  Settings as SettingsIcon,
} from 'lucide-react'
import { TerraxLogo } from '../components/ui/TerraxLogo'
import ProfileMenu from '../components/ui/ProfileMenu'
import ChatbotWidget from '../components/ui/ChatbotWidget'
import NotificationDropdown from '../components/ui/NotificationDropdown'
import ThemeToggle from '../components/ui/ThemeToggle'
import CurrencySwitcher from '../components/ui/CurrencySwitcher'
import { useAuth } from '../contexts/AuthContext'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import { PRODUCT_NAME } from '../shared/config'

const navItems = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: Gauge },
  { to: '/admin/properties', label: 'Properties', icon: Building2 },
  { to: '/admin/clients', label: 'Clients', icon: Users },
  { to: '/admin/users', label: 'Users', icon: UserCog },
  { to: '/admin/marketing', label: 'Marketing', icon: Megaphone },
  { to: '/admin/chatbot', label: 'AI Studio', icon: Bot },
  { to: '/admin/documents', label: 'Documents', icon: FileText },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
]

export default function AppLayout() {
  const [openMenu, setOpenMenu] = useState<'none' | 'notification' | 'profile'>('none')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isDesktop, setIsDesktop] = useState(() => window.innerWidth >= 1024)
  const notifRef = useRef<HTMLDivElement | null>(null)
  const profileRef = useRef<HTMLDivElement | null>(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const handleCommon = (target: Node | null) => {
      if (!target) return
      const insideNotif = !!notifRef.current && notifRef.current.contains(target)
      const insideProfile = !!profileRef.current && profileRef.current.contains(target)
      if (!insideNotif && !insideProfile) {
        setOpenMenu('none')
      }
    }

    const onMouseDown = (e: MouseEvent) => handleCommon(e.target as Node | null)
    const onTouchStartDoc = (e: TouchEvent) => handleCommon(e.target as Node | null)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu('none')
        setSidebarOpen(false)
      }
    }
    document.addEventListener('mousedown', onMouseDown, true)
    document.addEventListener('touchstart', onTouchStartDoc, true)
    document.addEventListener('keydown', onKey, true)

    return () => {
      document.removeEventListener('mousedown', onMouseDown, true)
      document.removeEventListener('touchstart', onTouchStartDoc, true)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [])

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth
      setIsDesktop(w >= 1024)
      if (w >= 1024 && sidebarOpen) setSidebarOpen(false)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [sidebarOpen])

  const touchStartX = useRef<number | null>(null)
  const onAsideTouchStart = (e: ReactTouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null
  }
  const onAsideTouchEnd = (e: ReactTouchEvent) => {
    if (touchStartX.current == null) return
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current
    if (endX - touchStartX.current < -50 && !isDesktop) setSidebarOpen(false)
    touchStartX.current = null
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: isDesktop ? 0 : sidebarOpen ? 0 : -260 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="fixed left-0 top-0 h-full w-[260px] border-r border-[var(--border)] bg-[var(--surface)] shadow-xl z-50 flex flex-col"
        role="navigation"
        aria-label="Admin sidebar"
        aria-hidden={!isDesktop && !sidebarOpen}
        id="admin-sidebar"
        onTouchStart={onAsideTouchStart}
        onTouchEnd={onAsideTouchEnd}
      >
        <div className="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#181715] dark:bg-white text-white dark:text-[#181715] flex items-center justify-center">
              <TerraxLogo size={17} />
            </span>
            <div>
              <div className="font-display text-xl font-extrabold uppercase text-[var(--accent)] leading-none">
                {PRODUCT_NAME}
              </div>
              <div className="text-[11px] text-[var(--text-muted)] mt-0.5">Admin Control</div>
            </div>
          </Link>
          {!isDesktop && (
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
              className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--overlay-hover)] hover:text-[var(--text)]'
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--border)] text-[11px] text-[var(--text-muted)]">
          {PRODUCT_NAME} Operations Portal
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex flex-col min-h-screen lg:ml-[260px]">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 px-3 sm:px-6 h-16 border-b border-[var(--border)] bg-[var(--nav-bg)] backdrop-blur-md">
          <div className="flex items-center gap-2 min-w-0">
            {!isDesktop && (
              <button
                type="button"
                aria-label="Toggle sidebar"
                aria-expanded={sidebarOpen}
                aria-controls="admin-sidebar"
                onClick={() => setSidebarOpen((s) => !s)}
                className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:text-[var(--accent)] shrink-0 cursor-pointer"
              >
                {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
            <button
              type="button"
              aria-label="Go back"
              onClick={() => void navigate(-1)}
              className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:text-[var(--accent)] shrink-0 cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <div className="text-sm sm:text-base font-semibold truncate">
              Welcome back, {user?.firstName || 'Admin'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:block">
              <CurrencySwitcher compact />
            </div>
            <ThemeToggle />
            <NotificationDropdown
              open={openMenu === 'notification'}
              onToggle={() => setOpenMenu(openMenu === 'notification' ? 'none' : 'notification')}
              containerRef={notifRef}
            />
            <ProfileMenu
              open={openMenu === 'profile'}
              onToggle={() => setOpenMenu(openMenu === 'profile' ? 'none' : 'profile')}
              containerRef={profileRef}
            />
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <div className="mb-4">
            <Breadcrumbs baseLabel="Admin" />
          </div>
          <Outlet />
        </main>
        <ChatbotWidget />
      </div>

      {/* Mobile overlay */}
      {!isDesktop && sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
        />
      )}
    </div>
  )
}
