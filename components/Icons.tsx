type IconProps = {
  className?: string
}

/**
 * Set ikon garis KalaTugas dengan gaya Skylearn:
 * stroke 2px, ujung & sambungan membulat, dan selalu mewarisi warna teks
 * (`currentColor` / `stroke-current`) agar terbaca di Light & Dark Mode.
 */
const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export function SunIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  )
}

export function MoonIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
    </svg>
  )
}

export function ClipboardListIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M8 11h8" />
      <path d="M8 15h8" />
      <path d="M8 19h5" />
    </svg>
  )
}

export function ClockIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

export function AlertTriangleIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="m10.29 3.86-8.18 14.14A2 2 0 0 0 3.82 21h16.36a2 2 0 0 0 1.71-3l-8.18-14.14a2 2 0 0 0-3.42 0Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  )
}

export function SearchIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <circle cx="11" cy="11" r="7" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  )
}

export function CheckIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export function CheckCircleIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  )
}

export function ShieldCheckIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export function CircleIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <circle cx="12" cy="12" r="8" />
    </svg>
  )
}

export function StarIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="m12 3 2.8 5.67 6.2.9-4.5 4.38 1.06 6.2L12 17.2l-5.56 2.95 1.06-6.2L3 9.57l6.2-.9L12 3Z" />
    </svg>
  )
}

export function SparklesIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3Z" />
      <path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" />
      <path d="m5 14 .8 2.2L8 17l-2.2.8L5 20l-.8-2.2L2 17l2.2-.8L5 14Z" />
    </svg>
  )
}

export function PlayIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="m7 4 13 8-13 8V4Z" />
    </svg>
  )
}

export function TrashIcon({ className = '' }: IconProps) {
  return (
    <svg {...iconProps} className={`stroke-current ${className}`}>
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  )
}
