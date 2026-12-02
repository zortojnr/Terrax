import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  UserCheck,
  ArrowRight,
  ChevronLeft,
} from 'lucide-react'
import { TerraxLogo } from '../../components/ui/TerraxLogo'
import { PRODUCT_NAME, COMPANY_NAME } from '../../shared/config'
import { useAuth, getRoleDashboardPath } from '../../contexts/AuthContext'

export default function Register() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client' as 'client' | 'agent',
    agreeToTerms: false,
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')

  const { register, isLoading } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!formData.agreeToTerms) {
      setError('Please accept the terms of service to continue.')
      return
    }

    try {
      const created = await register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      })
      void navigate(getRoleDashboardPath(created.role), { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const checked = (e.target as HTMLInputElement).checked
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

      {/* Architectural Left Visual Panel */}
      <div className="hidden lg:flex lg:col-span-5 relative bg-[#181715] text-white overflow-hidden">
        <img
          src="/images/properties/maitama-courtyard-residence.jpg"
          alt="Limestone courtyard residence in Maitama, Abuja"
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
          <div className="space-y-4 max-w-sm">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Verified Access
            </div>
            <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.95]">
              Discover, Tour & Close Faster
            </h2>
            <p className="text-sm text-white/75 leading-relaxed">
              Save Nigerian property shortlists in NGN, USD, or GBP, book physical or remote viewings, or manage brokerage workflows.
            </p>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="lg:col-span-7 flex items-center justify-center p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-lg pt-12 lg:pt-0 pb-6 lg:pb-0"
        >
          <div className="surface-card p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold uppercase tracking-wider">
                <TerraxLogo size={14} /> {PRODUCT_NAME}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
                Create Your Account
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                Join {PRODUCT_NAME} as a property buyer, investor, or advisor.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                aria-live="polite"
                className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-medium"
              >
                {error}
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    First Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                    <input
                      type="text"
                      name="firstName"
                      id="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      className="w-full h-11 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                      placeholder="First name"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    Last Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                    <input
                      type="text"
                      name="lastName"
                      id="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      className="w-full h-11 pl-10 pr-3 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                      placeholder="Last name"
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                  <input
                    type="email"
                    name="email"
                    id="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                    placeholder="you@domain.ng"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="role" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                  Workspace Role
                </label>
                <div className="relative">
                  <UserCheck className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                  <select
                    name="role"
                    id="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                    required
                  >
                    <option value="client">Client — Property Buyer / Investor</option>
                    <option value="agent">Agent — Real Estate Advisor</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="password" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    Password (min 6 chars)
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      id="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full h-11 pl-10 pr-10 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                      placeholder="Create password"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      id="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="w-full h-11 pl-10 pr-10 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                      placeholder="Confirm password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleInputChange}
                  className="w-4 h-4 mt-0.5 rounded accent-[var(--accent)]"
                  required
                />
                <span>
                  I agree to the {PRODUCT_NAME} platform usage guidelines and data protection practices.
                </span>
              </label>

              <button type="submit" disabled={isLoading} className="w-full btn-primary text-sm py-3">
                {isLoading ? (
                  <span>Creating account...</span>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-[var(--text-muted)]">
              Already have an account?{' '}
              <Link to="/login" className="font-semibold text-[var(--accent)] hover:underline">
                Sign in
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
