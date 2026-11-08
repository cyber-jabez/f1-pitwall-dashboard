import React from 'react'

export interface PageHeaderProps {
  title: string
  subtitle?: string
  eyebrow?: string
  contextBadge?: React.ReactNode
  context?: React.ReactNode
  children?: React.ReactNode
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  eyebrow,
  contextBadge,
  context,
  children,
}) => {
  const rightContent = context ?? contextBadge ?? children
  return (
    <header className="w-full border-b border-white/[0.08] pb-5 mb-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        {/* Left: Title & Descriptor */}
        <div className="flex-1 min-w-0">
          {eyebrow && (
            <div className="flex items-center gap-2 mb-1.5 font-mono text-[11px] text-graphite-400 uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-rosso inline-block" />
              <span>{eyebrow}</span>
            </div>
          )}
          <h1 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl uppercase tracking-tight text-white leading-none">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-graphite-300 mt-2 font-sans max-w-3xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {/* Right: Key Context & Controls */}
        {rightContent && (
          <div className="flex flex-wrap items-center gap-3 shrink-0 font-mono text-xs">
            {rightContent}
          </div>
        )}
      </div>
    </header>
  )
}

export default PageHeader
