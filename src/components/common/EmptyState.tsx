import React from 'react'
import Button from './Button'

export interface EmptyStateProps {
  title?: string
  message: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = 'NO TELEMETRY DATA',
  message,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`w-full py-16 px-6 border border-white/[0.08] bg-graphite-900 text-center flex flex-col items-center justify-center select-none ${className}`}
    >
      <div className="w-1.5 h-1.5 bg-graphite-400 mb-3" />
      <h3 className="font-display font-bold text-lg text-white uppercase tracking-wider mb-1">
        {title}
      </h3>
      <p className="font-sans text-xs text-graphite-400 max-w-md leading-relaxed mb-4">
        {message}
      </p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  )
}

export interface ErrorStateProps {
  title?: string
  error: string
  detail?: string
  onRetry?: () => void
  className?: string
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'INGESTION TELEMETRY FAULT',
  error,
  detail,
  onRetry,
  className = '',
}) => {
  return (
    <div
      className={`w-full py-12 px-6 border border-rosso/30 bg-graphite-900 text-center flex flex-col items-center justify-center select-none ${className}`}
    >
      <div className="w-2 h-2 bg-rosso mb-3" />
      <h3 className="font-display font-bold text-lg text-white uppercase tracking-wider mb-1">
        {title}
      </h3>
      <p className="font-mono text-xs text-rosso-bright font-bold uppercase max-w-lg mb-1">
        {error}
      </p>
      {detail && (
        <p className="font-sans text-xs text-graphite-400 max-w-md leading-relaxed mb-4">
          {detail}
        </p>
      )}
      {onRetry && (
        <div className="mt-2">
          <Button variant="secondary" size="sm" onClick={onRetry}>
            RETRY STREAM INGESTION
          </Button>
        </div>
      )}
    </div>
  )
}

export default EmptyState

