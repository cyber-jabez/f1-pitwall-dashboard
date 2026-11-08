import React, { useState } from 'react'
import type { F1LiveDriverTiming } from '../../services/f1LiveApiClient'
import { Timer, Search } from 'lucide-react'

interface MicroSectorsMatrixProps {
  drivers: F1LiveDriverTiming[]
  activeSessionName: string
  selectedDriverNumber?: string | null
  onSelectDriver?: (driverNumber: string) => void
}

export const MicroSectorsMatrix: React.FC<MicroSectorsMatrixProps> = ({
  drivers,
  activeSessionName,
  selectedDriverNumber,
  onSelectDriver,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filterFerrari, setFilterFerrari] = useState(false)

  const filteredDrivers = drivers.filter((d) => {
    if (filterFerrari && d.driver_number !== '16' && d.driver_number !== '44') {
      return false
    }
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return (
      d.name?.toLowerCase().includes(q) ||
      d.acronym?.toLowerCase().includes(q) ||
      d.driver_number.includes(q) ||
      d.team?.toLowerCase().includes(q)
    )
  })

  return (
    <div className="bg-[var(--graphite-900)] border border-white/10 p-4 sm:p-5 flex flex-col gap-4 font-mono text-xs select-none">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Timer className="w-4 h-4 text-[var(--rosso)]" />
            <span className="font-display font-bold text-xs uppercase tracking-wider text-white">
              MICRO-SECTORS TELEMETRY MATRIX // {activeSessionName}
            </span>
          </div>
          <span className="text-[11px] text-[var(--graphite-400)]">
            FOM micro-segment telemetry classification: 2064 (Purple), 2048 (Green), 2049 (Yellow)
          </span>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--graphite-400)]" />
            <input
              type="text"
              placeholder="Filter driver or team..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-[var(--graphite-800)] border border-white/10 pl-8 pr-3 py-1 text-white text-[11px] placeholder-[var(--graphite-400)] focus:outline-none focus:border-[var(--rosso)]"
            />
          </div>

          <button
            onClick={() => setFilterFerrari(!filterFerrari)}
            className={`px-3 py-1 text-[11px] font-bold font-mono border transition-colors ${
              filterFerrari
                ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                : 'bg-[var(--graphite-800)] text-[var(--graphite-400)] border-white/10 hover:text-white'
            }`}
          >
            FERRARI ONLY
          </button>
        </div>
      </div>

      {/* Segment Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-[var(--graphite-800)] border border-white/10 text-[10px]">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-purple-300">
            <span className="w-2.5 h-2.5 bg-[var(--purple)]" />
            <span className="font-bold">STATUS 2064: OVERALL FASTEST</span>
          </span>
          <span className="flex items-center gap-1.5 text-emerald-300">
            <span className="w-2.5 h-2.5 bg-[var(--green)]" />
            <span className="font-bold">STATUS 2048: PERSONAL BEST</span>
          </span>
          <span className="flex items-center gap-1.5 text-amber-300">
            <span className="w-2.5 h-2.5 bg-[var(--yellow)]" />
            <span>STATUS 2049: NORMAL</span>
          </span>
          <span className="flex items-center gap-1.5 text-[var(--graphite-400)]">
            <span className="w-2.5 h-2.5 bg-[var(--graphite-600)]" />
            <span>IN PIT / PENDING</span>
          </span>
        </div>
        <span className="text-[var(--graphite-400)] tabular-nums">{filteredDrivers.length} CARS LOGGED</span>
      </div>

      {/* Driver Micro-Sectors Rows */}
      <div className="flex flex-col gap-2 max-h-[580px] overflow-y-auto pr-1">
        {filteredDrivers.map((driver) => {
          const isFerrari = driver.driver_number === '16' || driver.driver_number === '44'
          const isSelected = selectedDriverNumber === driver.driver_number
          const s1 = driver.sectors?.[0]
          const s2 = driver.sectors?.[1]
          const s3 = driver.sectors?.[2]

          return (
            <div
              key={driver.driver_number}
              onClick={() => onSelectDriver?.(driver.driver_number)}
              className={`p-3 border transition-colors cursor-pointer flex flex-col gap-2.5 ${
                isFerrari
                  ? 'bg-[var(--graphite-800)] border-l-2 border-l-[var(--rosso)] border-white/15'
                  : isSelected
                  ? 'bg-[var(--graphite-800)] border-l-2 border-l-white border-white/20'
                  : 'bg-[var(--graphite-900)] border-white/10 hover:border-white/20 hover:bg-[var(--graphite-800)]'
              }`}
            >
              {/* Row Header */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="font-display font-extrabold text-sm w-5 text-white tabular-nums">
                    P{driver.position || '—'}
                  </span>
                  <span
                    className="w-1 h-4 shrink-0"
                    style={{ backgroundColor: driver.team_colour ? `#${driver.team_colour}` : '#666' }}
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-white text-xs">{driver.name || driver.acronym}</span>
                      <span className="text-[var(--graphite-400)] text-[10px] tabular-nums">#{driver.driver_number}</span>
                      {isFerrari && (
                        <span className="px-1.5 py-0.2 bg-[var(--rosso)] text-white text-[8px] font-black tracking-wider">
                          FERRARI
                        </span>
                      )}
                      {driver.in_pit && (
                        <span className="px-1.5 py-0.2 bg-amber-950/80 text-amber-300 border border-amber-800 text-[8px] font-bold">
                          IN PIT
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-[var(--graphite-400)]">
                      {driver.team || 'Constructor'} · {driver.laps_completed ? `${driver.laps_completed} LAPS` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <span className="text-[9px] text-[var(--graphite-400)] block">BEST LAP</span>
                    <span className="font-bold text-[var(--yellow)] text-xs font-mono tabular-nums">
                      {driver.best_lap_time || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--graphite-400)] block">LAST LAP</span>
                    <span className="font-mono text-white text-xs tabular-nums">
                      {driver.last_lap_time || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] text-[var(--graphite-400)] block">SPEED TRAP</span>
                    <span className="font-mono text-white font-bold text-xs tabular-nums">
                      {driver.speed_traps?.st
                        ? `${driver.speed_traps.st}`
                        : driver.speed_traps?.i1
                        ? `${driver.speed_traps.i1}`
                        : '—'}{' '}
                      <span className="text-[8px] text-[var(--graphite-400)]">KM/H</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 Sector Micro-Segments Matrix */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 border-t border-white/10">
                {/* Sector 1 */}
                <div className="p-2 bg-[var(--graphite-800)] border border-white/10 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--graphite-400)] font-bold">SECTOR 1</span>
                    <span
                      className={`px-1.5 py-0.2 font-mono font-bold tabular-nums ${
                        s1?.overall_best
                          ? 'text-[var(--purple)]'
                          : s1?.personal_best
                          ? 'text-[var(--green)]'
                          : 'text-white'
                      }`}
                    >
                      {s1?.value ? `${s1.value}s` : '—'}
                    </span>
                  </div>

                  {/* Micro-Sectors Dot Row */}
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-[var(--graphite-400)] w-8">MICRO:</span>
                    <div className="flex items-center gap-0.5 flex-1">
                      {(s1?.segments || []).map((seg, idx) => {
                        let bg = 'bg-[var(--graphite-600)]'
                        if (seg.status === 2064) bg = 'bg-[var(--purple)]'
                        else if (seg.status === 2048) bg = 'bg-[var(--green)]'
                        else if (seg.status === 2049) bg = 'bg-[var(--yellow)]'
                        return <span key={idx} className={`h-2.5 flex-1 ${bg}`} />
                      })}
                      {(!s1?.segments || s1.segments.length === 0) && (
                        <span className="text-[8px] text-[var(--graphite-400)]">PENDING</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sector 2 */}
                <div className="p-2 bg-[var(--graphite-800)] border border-white/10 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--graphite-400)] font-bold">SECTOR 2</span>
                    <span
                      className={`px-1.5 py-0.2 font-mono font-bold tabular-nums ${
                        s2?.overall_best
                          ? 'text-[var(--purple)]'
                          : s2?.personal_best
                          ? 'text-[var(--green)]'
                          : 'text-white'
                      }`}
                    >
                      {s2?.value ? `${s2.value}s` : '—'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-[var(--graphite-400)] w-8">MICRO:</span>
                    <div className="flex items-center gap-0.5 flex-1">
                      {(s2?.segments || []).map((seg, idx) => {
                        let bg = 'bg-[var(--graphite-600)]'
                        if (seg.status === 2064) bg = 'bg-[var(--purple)]'
                        else if (seg.status === 2048) bg = 'bg-[var(--green)]'
                        else if (seg.status === 2049) bg = 'bg-[var(--yellow)]'
                        return <span key={idx} className={`h-2.5 flex-1 ${bg}`} />
                      })}
                      {(!s2?.segments || s2.segments.length === 0) && (
                        <span className="text-[8px] text-[var(--graphite-400)]">PENDING</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sector 3 */}
                <div className="p-2 bg-[var(--graphite-800)] border border-white/10 flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-[var(--graphite-400)] font-bold">SECTOR 3</span>
                    <span
                      className={`px-1.5 py-0.2 font-mono font-bold tabular-nums ${
                        s3?.overall_best
                          ? 'text-[var(--purple)]'
                          : s3?.personal_best
                          ? 'text-[var(--green)]'
                          : 'text-white'
                      }`}
                    >
                      {s3?.value ? `${s3.value}s` : '—'}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-[var(--graphite-400)] w-8">MICRO:</span>
                    <div className="flex items-center gap-0.5 flex-1">
                      {(s3?.segments || []).map((seg, idx) => {
                        let bg = 'bg-[var(--graphite-600)]'
                        if (seg.status === 2064) bg = 'bg-[var(--purple)]'
                        else if (seg.status === 2048) bg = 'bg-[var(--green)]'
                        else if (seg.status === 2049) bg = 'bg-[var(--yellow)]'
                        return <span key={idx} className={`h-2.5 flex-1 ${bg}`} />
                      })}
                      {(!s3?.segments || s3.segments.length === 0) && (
                        <span className="text-[8px] text-[var(--graphite-400)]">PENDING</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default MicroSectorsMatrix
