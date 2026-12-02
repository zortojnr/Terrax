import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, ArrowLeft, Send, ChevronLeft } from 'lucide-react'
import { TerraxLogo } from '../../components/ui/TerraxLogo'
import { PRODUCT_NAME, COMPANY_NAME } from '../../shared/config'
import { forgotPasswordApi } from '../../services/authApi'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      await forgotPasswordApi(email)
      setIsSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send reset email')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] grid grid-cols-1 lg:grid-cols-12 relative">
      <Link
        to="/login"
        aria-label="Back to login"
        className="fixed left-4 top-4 z-40 inline-flex items-center gap-1.5 px-3.5 h-10 rounded-full border border-[var(--border)] bg-[var(--surface)]/95 backdrop-blur-md text-xs font-semibold text-[var(--text)] hover:text-[var(--accent)] shadow-xs transition-colors"
      >
        <ChevronLeft size={16} />
        <span>Sign In</span>
      </Link>

      {/* Architectural Left Visual Panel */}
      <div className="hidden lg:flex lg:col-span-6 relative bg-[#181715] text-white overflow-hidden">
        <img
          src="/images/properties/guzape-hillside-terrace.jpg"
          alt="Hillside terrace home in Guzape, Abuja"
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
          <div className="space-y-3 max-w-md">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Account Recovery
            </div>
            <h2 className="font-display text-5xl font-extrabold uppercase leading-[0.95]">
              Secure Access To Your Portfolio
            </h2>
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
                {isSubmitted ? 'Check Your Email' : 'Reset Password'}
              </h1>
              <p className="text-sm text-[var(--text-muted)]">
                {isSubmitted
                  ? 'We sent password reset instructions to your inbox.'
                  : 'Enter your registered email to receive reset instructions.'}
              </p>
            </div>

            {!isSubmitted ? (
              <>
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
                    <label htmlFor="reset-email" className="block text-xs font-semibold text-[var(--text-muted)] mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={17} />
                      <input
                        id="reset-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-11 pl-10 pr-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
                        placeholder="agent@demo.com"
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" disabled={isLoading} className="w-full btn-primary text-sm py-3">
                    {isLoading ? (
                      <span>Sending...</span>
                    ) : (
                      <>
                        <span>Send Reset Link</span>
                        <Send size={15} />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div className="text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] flex items-center justify-center">
                  <Send size={24} />
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  Reset instructions dispatched for <strong className="text-[var(--text)]">{email}</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setIsSubmitted(false)}
                  className="btn-outline text-xs px-4 py-2"
                >
                  Try another email
                </button>
              </div>
            )}

            <div className="text-center">
              <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline">
                <ArrowLeft size={14} /> Back to Sign In
              </Link>
            </div>

            <div className="pt-4 border-t border-[var(--border)] text-center text-[11px] text-[var(--text-muted)]">
              {COMPANY_NAME} · Lagos & Abuja
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
