import React from 'react'

export interface BadgeProps {
  children?: React.ReactNode
  variant?: 'default' | 'rosso' | 'green' | 'yellow' | 'purple' | 'blue' | 'outline' | 'neutral'
  size?: 'sm' | 'md'
  className?: string
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const sizeStyles = {
    sm: 'h-4 px-1.5 text-[9px]',
    md: 'h-5 px-2 text-[10px]',
  }

  const variantStyles = {
    default: 'bg-graphite-800 text-graphite-300 border border-white/[0.08]',
    neutral: 'bg-graphite-800 text-graphite-300 border border-white/[0.08]',
    rosso: 'bg-rosso-deep/40 text-rosso-bright border border-rosso/40',
    green: 'bg-[#2EDB7A]/15 text-[#2EDB7A] border border-[#2EDB7A]/30',
    yellow: 'bg-[#F5C400]/15 text-[#F5C400] border border-[#F5C400]/30',
    purple: 'bg-[#B14AED]/15 text-[#B14AED] border border-[#B14AED]/30',
    blue: 'bg-[#3D8BFF]/15 text-[#3D8BFF] border border-[#3D8BFF]/30',
    outline: 'bg-transparent text-graphite-300 border border-white/[0.16]',
  }

  return (
    <span
      className={`inline-flex items-center justify-center font-mono font-bold uppercase tracking-wider rounded-[2px] tabular-nums whitespace-nowrap select-none ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  )
}

// Standard Circular Formula 1 Tyre Compound Glyph
export interface TyreCompoundGlyphProps {
  compound: 'SOFT' | 'MEDIUM' | 'HARD' | 'INTERMEDIATE' | 'WET' | string
  laps?: number
  size?: 'sm' | 'md'
}

export const TyreCompoundGlyph: React.FC<TyreCompoundGlyphProps> = ({
  compound,
  laps,
  size = 'md',
}) => {
  const c = compound.toUpperCase()
  let color = '#FFFFFF'
  let letter = 'H'

  if (c.includes('SOFT') || c === 'S') {
    color = '#DC0000'
    letter = 'S'
  } else if (c.includes('MED') || c === 'M') {
    color = '#F5C400'
    letter = 'M'
  } else if (c.includes('HARD') || c === 'H') {
    color = '#FFFFFF'
    letter = 'H'
  } else if (c.includes('INTER') || c === 'I') {
    color = '#2EDB7A'
    letter = 'I'
  } else if (c.includes('WET') || c === 'W') {
    color = '#3D8BFF'
    letter = 'W'
  }

  const dimensions = size === 'sm' ? 'w-4 h-4 text-[9px]' : 'w-5 h-5 text-[10px]'

  return (
    <div className="inline-flex items-center gap-1.5 font-mono select-none" title={`${compound} ${laps !== undefined ? `(${laps} laps)` : ''}`}>
      <span
        className={`inline-flex items-center justify-center rounded-full font-bold border-2 leading-none shrink-0 ${dimensions}`}
        style={{ borderColor: color, color: color }}
      >
        {letter}
      </span>
      {laps !== undefined && (
        <span className="text-[11px] text-graphite-400 tabular-nums">
          L{laps}
        </span>
      )}
    </div>
  )
}

export default Badge
