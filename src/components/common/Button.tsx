import React from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  isLoading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  icon?: React.ReactNode
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  icon,
  disabled,
  className = '',
  ...props
}) => {
  const actualLeftIcon = leftIcon || icon
  const baseStyles =
    'inline-flex items-center justify-center font-display font-bold uppercase tracking-wider select-none transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:opacity-40 disabled:cursor-not-allowed'

  const sizeStyles = {
    sm: 'h-8 px-3 text-xs gap-1.5 rounded-[2px]',
    md: 'h-10 px-4 text-sm gap-2 rounded-[2px]',
    lg: 'h-12 px-6 text-base gap-2.5 rounded-[2px]',
  }

  const variantStyles = {
    primary:
      'bg-rosso text-white hover:bg-rosso-bright active:bg-rosso-deep border border-rosso-deep',
    secondary:
      'bg-transparent text-white border border-white/[0.16] hover:border-white/[0.4] hover:bg-white/[0.04] active:bg-white/[0.08]',
    tertiary:
      'bg-transparent text-graphite-300 hover:text-white underline-offset-4 hover:underline border-0 p-0 h-auto',
    danger:
      'bg-rosso-deep text-white border border-rosso hover:bg-rosso active:bg-rosso-deep',
  }

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent animate-spin shrink-0" />
      ) : (
        actualLeftIcon
      )}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  )
}

export default Button
