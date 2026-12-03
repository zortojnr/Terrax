import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { PRODUCT_NAME } from '../../shared/config'

export default function TerraxIntroSplash() {
  const prefersReducedMotion = useReducedMotion()
  const [phase, setPhase] = useState<'build' | 'open' | 'done'>(() =>
    prefersReducedMotion ? 'done' : 'build'
  )

  useEffect(() => {
    if (prefersReducedMotion) return
    const openTimer = window.setTimeout(() => setPhase('open'), 950)
    const doneTimer = window.setTimeout(() => setPhase('done'), 1600)
    return () => {
      window.clearTimeout(openTimer)
      window.clearTimeout(doneTimer)
    }
  }, [prefersReducedMotion])

  if (phase === 'done') return null

  const isOpening = phase === 'open'

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden ${
        isOpening ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Left Architectural Portal Curtain Door */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isOpening ? '-100%' : '0%' }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 w-1/2 bg-[var(--bg)] border-r border-[var(--border)]"
      />

      {/* Right Architectural Portal Curtain Door */}
      <motion.div
        initial={{ x: '0%' }}
        animate={{ x: isOpening ? '100%' : '0%' }}
        transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 right-0 w-1/2 bg-[var(--bg)] border-l border-[var(--border)]"
      />

      {/* Center Terrax Emblem: Pillars Appear + Roof Drops Onto Logo + Opens */}
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={isOpening ? { opacity: 0, scale: 1.18 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center gap-4 px-6"
      >
        <div className="w-24 h-24 rounded-2xl bg-[#181715] dark:bg-white flex items-center justify-center shadow-2xl border border-[var(--border-strong)] overflow-visible">
          <svg
            width="60"
            height="60"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="text-white dark:text-[#181715] overflow-visible"
          >
            {/* Architectural Roof Dropping Onto The Portal Walls */}
            <motion.path
              d="M3.5 11.25L12 4.5L20.5 11.25"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ y: -22, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                type: 'spring',
                stiffness: 320,
                damping: 19,
                delay: 0.2,
              }}
            />

            {/* Portal Structural Walls */}
            <motion.path
              d="M6.5 10.25V19.5H17.5V10.25"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ opacity: 0, scaleY: 0.65 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              style={{ transformOrigin: '12px 19.5px' }}
            />

            {/* Coral Entryway Opening Parting as Doors Open */}
            <motion.rect
              x="10.25"
              y="13"
              width="3.5"
              height="6.5"
              rx="0.85"
              fill="#EE6338"
              initial={{ scaleY: 0.2, opacity: 0 }}
              animate={
                isOpening
                  ? { scaleX: 2.2, opacity: 0.9 }
                  : { scaleY: 1, opacity: 1 }
              }
              transition={{ duration: 0.32, delay: isOpening ? 0 : 0.45 }}
              style={{ transformOrigin: '12px 19.5px' }}
            />
          </svg>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.38 }}
          className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-[0.18em] text-[var(--text)]"
        >
          {PRODUCT_NAME}
        </motion.div>
      </motion.div>
    </div>
  )
}
