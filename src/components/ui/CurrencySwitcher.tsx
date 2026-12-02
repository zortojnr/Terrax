import { CURRENCIES } from '../../shared/config'
import type { CurrencyCode } from '../../shared/config'
import { useCurrency } from '../../contexts/CurrencyContext'

const CODES: CurrencyCode[] = ['USD', 'NGN', 'GBP']

export default function CurrencySwitcher({ compact = false }: { compact?: boolean }) {
  const { currency, setCurrency } = useCurrency()

  return (
    <div
      className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-medium shadow-xs"
      role="group"
      aria-label="Select display currency"
    >
      {CODES.map((code) => {
        const active = currency === code
        const meta = CURRENCIES[code]
        return (
          <button
            key={code}
            type="button"
            onClick={() => setCurrency(code)}
            aria-pressed={active}
            title={meta.label}
            className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
              active
                ? 'bg-[#111315] text-white dark:bg-[#f6f4ee] dark:text-[#111315]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {compact ? meta.symbol : `${meta.symbol} ${code}`}
          </button>
        )
      })}
    </div>
  )
}
