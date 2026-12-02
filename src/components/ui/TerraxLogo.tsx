import type { SVGProps } from 'react'

interface TerraxLogoProps extends SVGProps<SVGSVGElement> {
  size?: number
}

/** Architectural Terrax geometric portal emblem */
export function TerraxLogo({ size = 16, className = '', ...props }: TerraxLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M3.5 11.25L12 4.5L20.5 11.25"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.5 10.25V19.5H17.5V10.25"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="10.25" y="13" width="3.5" height="6.5" rx="0.85" fill="#EE6338" />
    </svg>
  )
}
