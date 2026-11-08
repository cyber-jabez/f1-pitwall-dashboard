import React from 'react'

export interface SegmentedControlOption<T extends string | number> {
  value: T
  label: React.ReactNode
}

export interface SegmentedControlProps<T extends string | number> {
  options: SegmentedControlOption<T>[]
  value: T
  onChange: (value: T) => void
  size?: 'sm' | 'md'
  className?: string
}

export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  size = 'md',
  className = '',
}: SegmentedControlProps<T>) {
  const sizeStyles = {
    sm: 'h-7 text-[10px] px-2.5',
    md: 'h-8.5 text-xs px-3.5',
  }

  return (
    <div
      role="tablist"
      className={`inline-flex border border-white/[0.08] bg-graphite-900 select-none ${className}`}
    >
      {options.map((opt) => {
        const isSelected = opt.value === value
        return (
          <button
            key={String(opt.value)}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChange(opt.value)}
            className={`font-display font-bold uppercase tracking-wider transition-colors focus-visible:outline-none ${sizeStyles[size]} ${
              isSelected
                ? 'bg-rosso text-white'
                : 'text-graphite-400 hover:text-white hover:bg-white/[0.04]'
            }`}
          >
            {opt.label}
          </button>
        )
      })}
    </div>
  )
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
}

export const Select: React.FC<SelectProps> = ({
  label,
  children,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1 select-none">
      {label && (
        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-graphite-400">
          {label}
        </label>
      )}
      <select
        className={`h-8 px-2.5 bg-graphite-900 border border-white/[0.08] text-white font-mono text-xs focus-visible:outline-none focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white transition-colors cursor-pointer rounded-[2px] ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  leftIcon?: React.ReactNode
}

export const Input: React.FC<InputProps> = ({
  label,
  leftIcon,
  className = '',
  ...props
}) => {
  return (
    <div className="flex flex-col gap-1 select-none">
      {label && (
        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-graphite-400">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-2.5 text-graphite-400 pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          className={`h-8 w-full bg-graphite-900 border border-white/[0.08] text-white font-mono text-xs focus-visible:outline-none focus-visible:border-white focus-visible:ring-1 focus-visible:ring-white transition-colors rounded-[2px] ${
            leftIcon ? 'pl-8 pr-2.5' : 'px-2.5'
          } ${className}`}
          {...props}
        />
      </div>
    </div>
  )
}

export default SegmentedControl

