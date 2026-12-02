import { useState } from 'react'
import { Link } from 'react-router-dom'
import { X, ArrowUpRight, MapPin, Phone, Mail } from 'lucide-react'
import { TerraxLogo } from '../components/ui/TerraxLogo'
import {
  CURRENT_YEAR,
  PRODUCT_NAME,
  COMPANY_NAME,
  COMPANY_ADDRESS,
  COMPANY_PHONES,
  COMPANY_EMAILS,
} from './config'

export default function Footer() {
  const [legalDoc, setLegalDoc] = useState<'privacy' | 'terms' | null>(null)

  return (
    <>
      <footer className="mt-20 border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#181715] dark:bg-white text-white dark:text-[#181715]">
                <TerraxLogo size={16} />
              </span>
              <span className="font-display text-2xl font-extrabold uppercase text-[var(--accent)]">
                {PRODUCT_NAME}
              </span>
            </Link>
            <p className="text-[var(--text-muted)] text-sm mt-3.5 max-w-sm leading-relaxed">
              Verified luxury residences, commercial portfolios, and intelligent advisory across Lagos and Abuja.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['Ikoyi', 'Lekki Phase 1', 'Victoria Island', 'Maitama', 'Asokoro', 'Guzape'].map((hub) => (
                <span
                  key={hub}
                  className="px-2.5 py-1 rounded-full bg-[var(--surface-muted)] border border-[var(--border)] text-[11px] font-medium text-[var(--text-secondary)]"
                >
                  {hub}
                </span>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 grid grid-cols-2 gap-6 text-sm">
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Explore</div>
              <Link className="block text-[var(--text)] hover:text-[var(--accent)] transition-colors" to="/">
                Collection
              </Link>
              <Link className="block text-[var(--text)] hover:text-[var(--accent)] transition-colors" to="/chat">
                {PRODUCT_NAME} AI
              </Link>
              <Link className="block text-[var(--text)] hover:text-[var(--accent)] transition-colors" to="/support">
                FAQ & Support
              </Link>
            </div>
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Access</div>
              <Link className="block text-[var(--text)] hover:text-[var(--accent)] transition-colors" to="/register">
                Create Account
              </Link>
              <Link className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--accent)] transition-colors" to="/login">
                Log In <ArrowUpRight size={13} />
              </Link>
              <button
                type="button"
                onClick={() => setLegalDoc('privacy')}
                className="block text-left text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                Privacy
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc('terms')}
                className="block text-left text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                Terms
              </button>
            </div>
          </div>

          <div className="md:col-span-4 text-sm space-y-2.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">Nigeria Advisory Desk</div>
            <div className="flex items-start gap-2 text-[var(--text-muted)]">
              <MapPin size={15} className="text-[var(--accent)] shrink-0 mt-0.5" />
              <span>{COMPANY_ADDRESS}</span>
            </div>
            <div className="flex items-start gap-2 text-[var(--text-muted)]">
              <Phone size={15} className="text-[var(--accent)] shrink-0 mt-0.5" />
              <span>{COMPANY_PHONES.join(' · ')}</span>
            </div>
            <div className="flex items-start gap-2 text-[var(--text-muted)]">
              <Mail size={15} className="text-[var(--accent)] shrink-0 mt-0.5" />
              <span>{COMPANY_EMAILS.join(' · ')}</span>
            </div>
            <div className="text-[var(--text-muted)] text-xs pt-3 border-t border-[var(--border)]">
              © {CURRENT_YEAR} {COMPANY_NAME}. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

      {legalDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLegalDoc(null)}
          role="dialog"
          aria-modal="true"
          aria-label={legalDoc === 'privacy' ? 'Privacy Summary' : 'Terms of Use'}
        >
          <div
            className="w-full max-w-lg rounded-2xl dropdown-card p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[var(--text)]">
                {legalDoc === 'privacy' ? `${PRODUCT_NAME} Privacy Summary` : `${PRODUCT_NAME} Terms of Use`}
              </h3>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close modal"
                className="p-2 rounded-full hover:bg-[var(--overlay-hover)] text-[var(--text-muted)] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {legalDoc === 'privacy'
                ? `${PRODUCT_NAME} processes inquiry, viewing, and document metadata solely to power property matching, e-signature workflows, and client communication. Session data in this demo environment stays locally in your browser.`
                : `Use of ${PRODUCT_NAME} is governed by role-based access controls for clients, agents, and platform administrators. Generated AI copy and contract templates should be reviewed before final execution.`}
            </p>
            <div className="flex justify-end">
              <button type="button" onClick={() => setLegalDoc(null)} className="btn-dark text-sm px-5 py-2">
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
