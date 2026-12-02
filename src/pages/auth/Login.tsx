import { useState } from 'react'
import type { FormEvent, ChangeEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Mail, Lock, ArrowRight, ChevronLeft } from 'lucide-react'
import { TerraxLogo } from '../../components/ui/TerraxLogo'
import { PRODUCT_NAME, COMPANY_NAME } from '../../shared/config'
import { useAuth, getRoleDashboardPath } from '../../contexts/AuthContext'

function getSafeRedirect(pathname: unknown): string | null {
  if (typeof pathname !== 'string') return null
  if (!pathname.startsWith('/') || pathname.startsWith('//')) return null
  return pathname
}

export default function Login() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')

  const { login, isLoading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = getSafeRedirect((location.state as { from?: { pathname?: unknown } } | null)?.from?.pathname)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    try {
      const signedInUser = await login(formData.email, formData.password)
      void navigate(from || getRoleDashboardPath(signedInUser.role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    }
  }

  const fillDemo = (role: 'admin' | 'agent' | 'client') => {
    setFormData({
      email: `${role}@demo.com`,
      password: `${role}123`,
      rememberMe: true,
    })
    setError('')
  }

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] grid grid-cols-1 lg:grid-cols-12 relative">
      <Link
        to="/"
        aria-label="Back to home"
        className="fixed left-4 top-4 z-40 inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md text-xs font-semibold text-[var(--text)] hover:text-[var(--accent)] shadow-xs transition-colors"
      >
        <ChevronLeft size={16} />
        <span>Home</span>
      </Link>

      {/* Architectural Left Visual Panel (Desktop) */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#181715] text-white overflow-hidden">
        <img
          src="/images/properties/lekki-smart-duplex.jpg"
          alt="Contemporary duplex in Lekki Phase 1, Lagos"
          className="absolute inset-0 w-full h-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/25" />
        <div className="relative z-10 p-12 flex flex-col justify-between w-full">
          <div className="pt-10 flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-white text-[#181715] flex items-center justify-center">
              <TerraxLogo size={18} />
            </span>
            <span className="font-display text-2xl font-extrabold uppercase tracking-tight">
              {PRODUCT_NAME}
            </span>
          </div>
          <div className="space-y-4 max-w-md">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Lagos & Abuja Property Workspaces
            </div>
            <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.95]">
              One Platform For Buyers, Advisors & Directors
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Manage verified Nigerian property portfolios, switch live across NGN, USD, and GBP, and coordinate client inspections and agreements effortlessly.
            </p>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="lg:col-span-6 flex items-center justify-center p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md pt-12 lg:pt-0"
        >
          <div className="surface-card p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold uppercase tracking-wider">
                <TerraxLogo size={14} /> {PRODUCT_NAME}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
                Welcome Back
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                Sign in to access your Client, Agent, or Admin workspace.
              </p>
            </div>

            {/* Demo Quick-Fill Box (Preserved for Demo) */}
            <div className="p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--text)]">Demo Quick Access</span>
                <span className="text-[var(--text-muted)]">Click a role to auto-fill</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['client', 'agent', 'admin'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => fillDemo(r)}
                    className="px-2.5 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-xs font-semibold capitalize text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                    placeholder="agent@demo.com"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full h-11 pl-10 pr-11 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                    placeholder="Enter your password"
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleInputChange}
                    className="w-4 h-4 rounded accent-[var(--accent)]"
                  />
                  <span>Remember me</span>
                </label>
                <Link to="/forgot-password" className="font-semibold text-[var(--accent)] hover:underline">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full btn-primary text-sm py-3"
              >
                {isLoading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-[var(--text-muted)]">
              New to {PRODUCT_NAME}?{' '}
              <Link to="/register" className="font-semibold text-[var(--accent)] hover:underline">
                Create an account
              </Link>
            </p>

            <div className="pt-4 border-t border-[var(--border)] text-center text-[11px] text-[var(--text-muted)]">
              {COMPANY_NAME} · Lagos & Abuja
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
