import React, { useState, useEffect } from 'react'
import { openf1LiveClient, type OpenF1CarDataPoint } from '../../services/openf1LiveClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import { Button } from '../common/Button'
import { Play, Pause, RotateCcw, Activity, Clock, ChevronLeft } from 'lucide-react'

export const TelemetryReplayView: React.FC = () => {
  const [sessionKey, setSessionKey] = useState<number>(9472) // Default Sakhir GP 2024
  const [driverNumber, setDriverNumber] = useState<number>(16) // Default Charles Leclerc
  const [telemetry, setTelemetry] = useState<OpenF1CarDataPoint[]>([])
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)
  const [currentIndex, setCurrentIndex] = useState<number>(0)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1)

  useEffect(() => {
    let mounted = true
    const loadTelemetry = async () => {
      try {
        const res = await openf1LiveClient.fetchDriverTelemetry(sessionKey, driverNumber)
        if (!mounted) return
        setTelemetry(res.data)
        setProvenance(res.provenance)
        setCurrentIndex(0)
        setIsPlaying(false)
      } catch (err) {
        console.warn('Failed to load historical telemetry replay:', err)
      }
    }
    loadTelemetry()
    return () => {
      mounted = false
    }
  }, [sessionKey, driverNumber])

  useEffect(() => {
    if (!isPlaying || telemetry.length === 0) return

    const intervalTime = Math.max(50, 250 / playbackSpeed)
    const timer = setInterval(() => {
      setCurrentIndex((prev) => {
        if (prev >= telemetry.length - 1) {
          setIsPlaying(false)
          return prev
        }
        return prev + 1
      })
    }, intervalTime)
    return () => clearInterval(timer)
  }, [isPlaying, playbackSpeed, telemetry])

  const currentPt = telemetry[currentIndex] || null

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="HISTORICAL TELEMETRY REPLAY"
          subtitle="AUTHENTIC CAR SENSOR TIME-SERIES // OPENF1 HISTORICAL LOGS"
          context={
            <div className="flex items-center gap-2 font-mono text-xs">
              <select
                value={sessionKey}
                onChange={(e) => setSessionKey(Number(e.target.value))}
                className="bg-[var(--graphite-800)] border border-white/15 px-3 py-1.5 text-white focus:outline-none focus:border-[var(--rosso)] cursor-pointer"
              >
                <option value={9472}>SAKHIR GP 2024 (#9472)</option>
                <option value={9590}>MONZA GP 2024 (#9590)</option>
                <option value={9523}>MONACO GP 2024 (#9523)</option>
              </select>

              <select
                value={driverNumber}
                onChange={(e) => setDriverNumber(Number(e.target.value))}
                className="bg-[var(--graphite-800)] border border-white/15 px-3 py-1.5 text-white focus:outline-none focus:border-[var(--rosso)] cursor-pointer"
              >
                <option value={16}>#16 CHARLES LECLERC</option>
                <option value={44}>#44 LEWIS HAMILTON</option>
              </select>

              <a href="#live-telemetry">
                <Button variant="secondary" size="sm" icon={<ChevronLeft className="w-3.5 h-3.5" />}>
                  LIVE
                </Button>
              </a>
            </div>
          }
        />

        {provenance && (
          <div className="mb-6">
            <DataProvenanceBadge
              provenance={provenance}
              title={`OpenF1 Historical Replay // Session #${sessionKey} Driver #${driverNumber}`}
            />
          </div>
        )}

        <div className="flex flex-col gap-6">
          {telemetry.length > 0 ? (
            <>
              {/* Playback Controls Card */}
              <div className="p-6 bg-[var(--graphite-900)] border border-white/10 flex flex-col gap-4 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  {/* Play/Pause/Reset Controls */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="w-10 h-10 bg-[var(--rosso)] hover:bg-[var(--rosso-bright)] text-white flex items-center justify-center transition-colors"
                      title={isPlaying ? 'Pause replay' : 'Play replay'}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                    </button>

                    <button
                      onClick={() => {
                        setIsPlaying(false)
                        setCurrentIndex(0)
                      }}
                      className="w-10 h-10 bg-[var(--graphite-800)] hover:bg-[var(--graphite-700)] border border-white/10 text-white flex items-center justify-center transition-colors"
                      title="Rewind to start"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    {/* Speed Multiplier */}
                    <div className="flex items-center bg-[var(--graphite-800)] border border-white/10 p-0.5 ml-2">
                      {[1, 2, 4].map((spd) => (
                        <button
                          key={spd}
                          onClick={() => setPlaybackSpeed(spd)}
                          className={`px-2.5 py-1 text-xs font-mono font-bold transition-colors ${
                            playbackSpeed === spd ? 'bg-[var(--rosso)] text-white' : 'text-[var(--graphite-400)] hover:text-white'
                          }`}
                        >
                          {spd}X
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[var(--graphite-400)]">
                    <Clock className="w-4 h-4 text-[var(--yellow)]" />
                    <span>TIMESTAMP:</span>
                    <span className="font-mono font-bold text-white tabular-nums">{currentPt?.date || '—'}</span>
                  </div>
                </div>

                {/* Progress Slider */}
                <div className="flex items-center gap-4 pt-2">
                  <input
                    type="range"
                    min="0"
                    max={telemetry.length - 1}
                    value={currentIndex}
                    onChange={(e) => {
                      setIsPlaying(false)
                      setCurrentIndex(Number(e.target.value))
                    }}
                    className="w-full accent-[var(--rosso)] cursor-pointer h-1.5 bg-[var(--graphite-800)]"
                  />
                  <span className="text-[var(--graphite-400)] whitespace-nowrap tabular-nums">
                    {currentIndex + 1} / {telemetry.length}
                  </span>
                </div>
              </div>

              {/* Ingested Live Readings HUD */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-center">
                <div className="p-5 bg-[var(--graphite-900)] border border-white/10">
                  <span className="text-[var(--graphite-400)] text-[10px] block uppercase">SPEED</span>
                  <span className="font-display font-extrabold text-3xl sm:text-4xl text-white tabular-nums">
                    {currentPt ? currentPt.speed : '—'}
                  </span>
                  <span className="text-[10px] text-[var(--yellow)] block mt-1">KM/H</span>
                </div>

                <div className="p-5 bg-[var(--graphite-900)] border border-white/10">
                  <span className="text-[var(--graphite-400)] text-[10px] block uppercase">THROTTLE</span>
                  <span className="font-display font-extrabold text-3xl sm:text-4xl text-emerald-400 tabular-nums">
                    {currentPt ? `${currentPt.throttle}%` : '—'}
                  </span>
                  <span className="text-[10px] text-[var(--graphite-400)] block mt-1">POSITION</span>
                </div>

                <div className="p-5 bg-[var(--graphite-900)] border border-white/10">
                  <span className="text-[var(--graphite-400)] text-[10px] block uppercase">BRAKE</span>
                  <span className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--rosso)] tabular-nums">
                    {currentPt ? (currentPt.brake > 0 ? `${currentPt.brake}%` : 'OFF') : '—'}
                  </span>
                  <span className="text-[10px] text-[var(--graphite-400)] block mt-1">PRESSURE</span>
                </div>

                <div className="p-5 bg-[var(--graphite-900)] border border-white/10">
                  <span className="text-[var(--graphite-400)] text-[10px] block uppercase">ENGINE RPM</span>
                  <span className="font-display font-extrabold text-3xl sm:text-4xl text-[var(--yellow)] tabular-nums">
                    {currentPt ? currentPt.rpm : '—'}
                  </span>
                  <span className="text-[10px] text-[var(--graphite-400)] block mt-1">GEAR {currentPt?.n_gear ?? '—'}</span>
                </div>
              </div>
            </>
          ) : (
            <div className="p-16 bg-[var(--graphite-900)] border border-white/10 text-center font-mono">
              <Activity className="w-8 h-8 text-[var(--graphite-400)] mx-auto mb-3" />
              <h3 className="font-bold text-white text-base mb-1 uppercase tracking-wider">NO HISTORICAL TELEMETRY LOG LOADED</h3>
              <p className="text-[var(--graphite-400)] text-xs max-w-md mx-auto">
                OpenF1 returned no recorded points for this session filter. Try selecting another session key from the dropdown above.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TelemetryReplayView
