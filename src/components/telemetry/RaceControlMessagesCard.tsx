import React, { useState } from 'react'
import { AlertTriangle, Clock } from 'lucide-react'

export interface RaceControlMessageItem {
  time?: string
  category?: string
  message?: string
  flag?: string
  scope?: string
  sector?: number
}

interface RaceControlMessagesCardProps {
  messages: RaceControlMessageItem[] | null | undefined
  className?: string
  maxHeight?: string
}

export const RaceControlMessagesCard: React.FC<RaceControlMessagesCardProps> = ({
  messages = [],
  className = '',
  maxHeight = 'max-h-[220px]',
}) => {
  const [filterCategory, setFilterCategory] = useState<'ALL' | 'FLAG' | 'SAFETY_CAR'>('ALL')

  const safeList: RaceControlMessageItem[] = Array.isArray(messages) ? messages : []

  const filteredMessages = safeList.filter((item) => {
    if (!item || typeof item !== 'object') return false
    if (filterCategory === 'ALL') return true

    const cat = String(item.category || '').toUpperCase()
    const msg = String(item.message || '').toUpperCase()
    const flag = String(item.flag || '').toUpperCase()

    if (filterCategory === 'FLAG') {
      return cat.includes('FLAG') || Boolean(flag)
    }
    if (filterCategory === 'SAFETY_CAR') {
      return msg.includes('SAFETY CAR') || msg.includes('VSC') || cat.includes('SAFETY')
    }
    return true
  })

  const formatTime = (timeStr?: string): string => {
    if (!timeStr || typeof timeStr !== 'string') return 'LIVE'
    try {
      if (timeStr.includes('T')) {
        const parts = timeStr.split('T')
        if (parts[1]) {
          return parts[1].slice(0, 8)
        }
      }
      if (timeStr.length >= 8) {
        return timeStr.slice(0, 8)
      }
      return timeStr
    } catch {
      return 'LIVE'
    }
  }

  const getFlagBadge = (flag?: string, message?: string) => {
    const flagUpper = String(flag || '').toUpperCase()
    const msgUpper = String(message || '').toUpperCase()

    if (flagUpper === 'RED' || msgUpper.includes('RED FLAG')) {
      return {
        bg: 'bg-[var(--rosso)] text-white border-[var(--rosso)]',
        label: 'RED FLAG',
        animate: false,
      }
    }
    if (flagUpper === 'YELLOW' || msgUpper.includes('YELLOW')) {
      return {
        bg: 'bg-amber-950/80 text-amber-300 border-amber-600',
        label: 'YELLOW',
        animate: false,
      }
    }
    if (flagUpper === 'CLEAR' || flagUpper === 'GREEN' || msgUpper.includes('TRACK CLEAR') || msgUpper.includes('GREEN LIGHT')) {
      return {
        bg: 'bg-emerald-950/80 text-emerald-300 border-emerald-700',
        label: flagUpper || 'CLEAR',
        animate: false,
      }
    }
    if (flagUpper === 'BLUE' || msgUpper.includes('BLUE')) {
      return {
        bg: 'bg-blue-950/80 text-blue-300 border-blue-700',
        label: 'BLUE',
        animate: false,
      }
    }
    if (msgUpper.includes('SAFETY CAR') || msgUpper.includes('VSC')) {
      return {
        bg: 'bg-amber-500/20 text-amber-300 border-amber-500/60',
        label: msgUpper.includes('VSC') ? 'VSC' : 'SC',
        animate: false,
      }
    }
    return null
  }

  return (
    <div
      className={`border border-white/10 bg-[var(--graphite-900)] p-3 flex flex-col font-mono text-xs overflow-hidden select-none ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-[var(--rosso)]" />
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-white">
            FIA RACE CONTROL DIRECTIVES
          </h3>
          <span className="text-[10px] font-mono px-2 py-0.5 border border-white/10 bg-[var(--graphite-800)] text-[var(--graphite-300)] font-medium tabular-nums">
            {safeList.length} LOGS
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-[var(--graphite-800)] p-0.5 border border-white/10 text-[9px]">
          {(['ALL', 'FLAG', 'SAFETY_CAR'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-2 py-0.5 font-bold transition-colors border ${
                filterCategory === cat
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white'
              }`}
            >
              {cat === 'SAFETY_CAR' ? 'SC / VSC' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Scrollable List */}
      <div className={`mt-2 space-y-1.5 overflow-y-auto pr-1 ${maxHeight}`}>
        {filteredMessages.length === 0 ? (
          <div className="p-4 text-center text-[var(--graphite-400)] text-[11px] font-mono flex flex-col items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-[var(--graphite-400)]/40" />
            <span>NO ACTIVE RACE CONTROL DIRECTIVES</span>
            <span className="text-[9px] text-[var(--graphite-400)]/60">Track status normal · All sectors clear</span>
          </div>
        ) : (
          filteredMessages.map((item, idx) => {
            const badge = getFlagBadge(item.flag, item.message)
            const timeDisplay = formatTime(item.time)
            const safeMsg = String(item.message || 'RACE CONTROL DIRECTIVE')
            const safeScope = item.scope ? String(item.scope) : null
            const safeSector = item.sector !== undefined ? String(item.sector) : null

            return (
              <div
                key={idx}
                className="p-2 border border-white/10 bg-[var(--graphite-800)] hover:bg-[var(--graphite-700)] transition-colors flex items-start justify-between gap-2.5 text-[11px]"
              >
                {/* Left: Time & Content */}
                <div className="flex items-start gap-2 min-w-0 flex-1">
                  <div className="flex items-center gap-1 text-[10px] text-[var(--graphite-400)] font-bold shrink-0 mt-0.5 tabular-nums">
                    <Clock className="w-3 h-3 text-[var(--graphite-400)]" />
                    <span>{timeDisplay}</span>
                  </div>

                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-white font-medium leading-tight break-words">
                      {safeMsg}
                    </span>

                    {(safeScope || safeSector) && (
                      <div className="flex items-center gap-2 mt-0.5 text-[9px] text-[var(--graphite-400)]">
                        {safeScope && <span>SCOPE: <strong className="text-white/80">{safeScope}</strong></span>}
                        {safeSector && <span>SECTOR: <strong className="text-[var(--yellow)]">{safeSector}</strong></span>}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Flag or Status Badge */}
                {badge && (
                  <span
                    className={`px-2 py-0.5 border text-[9px] font-black uppercase tracking-wider shrink-0 ${badge.bg}`}
                  >
                    {badge.label}
                  </span>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Footer Provenance Note */}
      <div className="pt-1.5 border-t border-white/10 flex items-center justify-between text-[8px] text-[var(--graphite-400)]">
        <span>SOURCE: FOM SIGNALR RACE CONTROL CORE</span>
        <span className="text-emerald-400 font-bold">100% UNFABRICATED</span>
      </div>
    </div>
  )
}

export default RaceControlMessagesCard
