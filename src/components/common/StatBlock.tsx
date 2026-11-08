import React from 'react'

export interface StatBlockProps {
  value: React.ReactNode
  label: string
  sublabel?: string
  trend?: {
    direction: 'up' | 'down' | 'neutral'
    value: string
  }
  color?: string
  size?: 'sm' | 'md' | 'lg'
}

export const StatBlock: React.FC<StatBlockProps> = ({
  value,
  label,
  sublabel,
  trend,
  color,
  size = 'md',
}) => {
  const valueSizes = {
    sm: 'text-2xl sm:text-3xl leading-none',
    md: 'text-3xl sm:text-4xl lg:text-5xl leading-none',
    lg: 'text-5xl sm:text-6xl lg:text-7xl leading-none',
  }

  return (
    <div className="flex flex-col select-none py-1">
      {/* Massive condensed hero stat value */}
      <div
        className={`font-display font-bold uppercase tracking-tight tabular-nums ${valueSizes[size]}`}
        style={color ? { color } : { color: '#FFFFFF' }}
      >
        {value}
      </div>

      {/* Small uppercase descriptor beneath */}
      <div className="flex items-center gap-2 mt-1.5 font-mono">
        <span className="text-[11px] text-graphite-400 font-bold uppercase tracking-wider block">
          {label}
        </span>
        {trend && (
          <span
            className={`text-[10px] font-bold tabular-nums ${
              trend.direction === 'up'
                ? 'text-[#2EDB7A]'
                : trend.direction === 'down'
                ? 'text-rosso-bright'
                : 'text-graphite-400'
            }`}
          >
            {trend.direction === 'up' ? '▲' : trend.direction === 'down' ? '▼' : '—'} {trend.value}
          </span>
        )}
      </div>

      {sublabel && (
        <span className="text-[10px] text-graphite-400 font-mono mt-0.5 block">
          {sublabel}
        </span>
      )}
    </div>
  )
}

export interface StatGridProps {
  children: React.ReactNode
  columns?: 2 | 3 | 4 | 5 | 6
  className?: string
}

export const StatGrid: React.FC<StatGridProps> = ({
  children,
  columns = 4,
  className = '',
}) => {
  const colStyles = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  }

  return (
    <div
      className={`grid ${colStyles[columns]} gap-6 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] ${className}`}
    >
      {React.Children.map(children, (child, idx) => (
        <div key={idx} className={idx > 0 ? 'sm:pl-6 pt-4 sm:pt-0' : ''}>
          {child}
        </div>
      ))}
    </div>
  )
}

export default StatBlock

