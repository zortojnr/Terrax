import { motion, useReducedMotion } from 'framer-motion'
import {
  Brain,
  Building2,
  Users,
  LineChart,
  FileText,
  Cpu,
  ShieldCheck,
  Award,
  Target,
  Bot,
  ArrowRight,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { TerraxLogo } from '../../components/ui/TerraxLogo'
import { PRODUCT_NAME, AI_ASSISTANT_NAME, COMPANY_NAME } from '../../shared/config'
import { fadeSlideUp, staggerContainer } from '../../shared/motion'

export default function About() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className="py-6 sm:py-10 space-y-12">
      {/* Editorial Hero Split */}
      <section className="rounded-[2rem] overflow-hidden border border-[var(--border)] bg-[var(--surface)] grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center space-y-5">
          <span className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] text-xs font-bold uppercase tracking-wider">
            <TerraxLogo size={14} /> About {PRODUCT_NAME}
          </span>
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold uppercase tracking-tight leading-[0.95] text-[var(--text)]">
            Elevating Nigerian Real Estate Advisory
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed max-w-xl">
            {PRODUCT_NAME} by {COMPANY_NAME} unifies curated property discovery across Lagos and Abuja
            with multi-currency NGN, USD, and GBP pricing, intelligent client matching, and digital document closing.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link to="/properties" className="btn-primary text-sm px-6">
              Explore Portfolio <ArrowRight size={15} />
            </Link>
            <Link to="/contact" className="btn-outline text-sm px-5">
              Speak With Us
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full">
          <img
            src="/images/properties/asokoro-executive-mansion.jpg"
            alt="Contemporary Nigerian executive residence in Asokoro, Abuja"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 px-4 py-2.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-xs font-medium">
            Asokoro · Maitama · Guzape · Ikoyi · Lekki Phase 1 · Victoria Island
          </div>
        </div>
      </section>

      {/* Thesis Strip */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            title: 'Our Mission',
            text: `Bring clarity, title verification discipline, and speed to premier Nigerian real estate transactions for both resident and diaspora buyers.`,
            Icon: Target,
          },
          {
            title: 'Our Vision',
            text: `Equip modern Nigerian brokerages and property investors with trusted market intelligence, instant multi-currency valuation, and automated closing workflows.`,
            Icon: Award,
          },
        ].map(({ title, text, Icon }) => (
          <div key={title} className="surface-card p-6 sm:p-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-[var(--accent)] font-bold">
              <Icon size={18} />
              <h2 className="text-lg text-[var(--text)]">{title}</h2>
            </div>
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{text}</p>
          </div>
        ))}
      </section>

      {/* Platform Pillars */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Platform Architecture
          </h2>
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Three Integrated Portals
          </span>
        </div>
        <motion.div
          variants={prefersReducedMotion ? undefined : staggerContainer}
          initial={prefersReducedMotion ? false : 'hidden'}
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {[
            { step: '01', title: 'Automated Listing Copy', text: 'Draft polished campaign assets tailored to Lagos and Abuja investor audiences.', Icon: Brain },
            { step: '02', title: 'Lead & Viewing Pipeline', text: 'Coordinate buyer inquiries, schedule physical or virtual inspections, and assign advisors.', Icon: Users },
            { step: '03', title: `24/7 ${AI_ASSISTANT_NAME}`, text: 'Respond instantaneously to buyer specifications across budgets and districts.', Icon: Bot },
            { step: '04', title: 'Corridor Telemetry', text: 'Track demand trends, inquiry velocity, and closing metrics in real time.', Icon: LineChart },
            { step: '05', title: 'Contracts & E-Signatures', text: 'Prepare tenancy agreements, purchase deeds, redlines, and digital signatures.', Icon: FileText },
            { step: '06', title: 'Diaspora Currency Engine', text: 'Switch smoothly between NGN (₦), USD ($), and GBP (£) equivalents.', Icon: Building2 },
          ].map(({ step, title, text, Icon }) => (
            <motion.div
              key={title}
              variants={prefersReducedMotion ? undefined : fadeSlideUp}
              className="surface-card p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <span className="font-display text-2xl font-extrabold text-[var(--text-muted)]/40">
                  {step}
                </span>
              </div>
              <h3 className="font-bold text-[var(--text)]">{title}</h3>
              <p className="text-[var(--text-muted)] text-sm mt-2 leading-relaxed">{text}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Core Values */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { title: 'Precision', Icon: Cpu },
          { title: 'Verification', Icon: ShieldCheck },
          { title: 'Speed', Icon: Award },
          { title: 'Scale', Icon: Target },
        ].map(({ title, Icon }) => (
          <div key={title} className="surface-card p-5 text-center">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] mb-2">
              <Icon size={18} />
            </div>
            <div className="text-sm font-bold text-[var(--text)]">{title}</div>
          </div>
        ))}
      </section>
    </div>
  )
}
