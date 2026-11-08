import React, { useState, useEffect } from 'react'
import {
  openf1LiveClient,
  type OpenF1CarDataPoint,
  type LiveStatusState,
} from '../../services/openf1LiveClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import { StatBlock, StatGrid, Button, Select, Badge } from '../common'
import {
  Play,
  Pause,
  RotateCcw,
  RefreshCw,
  Flame,
  Activity,
} from 'lucide-react'

interface DriverTelemetryProfile {
  number: number
  name: string
  team: string
  color: string
  textColor: string
  country: string
}

const DRIVER_PROFILES: DriverTelemetryProfile[] = [
  {
    number: 16,
    name: 'CHARLES LECLERC',
    team: 'Scuderia Ferrari HP',
    color: '#DC0000',
    textColor: 'text-white',
    country: 'Monaco',
  },
  {
    number: 44,
    name: 'LEWIS HAMILTON',
    team: 'Scuderia Ferrari HP',
    color: '#F5C400',
    textColor: 'text-black',
    country: 'United Kingdom',
  },
  {
    number: 1,
    name: 'MAX VERSTAPPEN',
    team: 'Red Bull Racing',
    color: '#3671C6',
    textColor: 'text-white',
    country: 'Netherlands',
  },
  {
    number: 4,
    name: 'LANDO NORRIS',
    team: 'McLaren F1 Team',
    color: '#FF8000',
    textColor: 'text-black',
    country: 'United Kingdom',
  },
]

export const LiveTelemetryView: React.FC = () => {
  const [selectedDriverNum, setSelectedDriverNum] = useState<number>(16)
  const [selectedSessionKey, setSelectedSessionKey] = useState<number>(9590) // Monza 2024
  const [liveStatus, setLiveStatus] = useState<LiveStatusState | null>(null)
  const [telemetrySlice, setTelemetrySlice] = useState<OpenF1CarDataPoint[]>([])
  const [selectedIndex, setSelectedIndex] = useState<number>(0)
  const [isPlaying, setIsPlaying] = useState<boolean>(true)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1)
  const [unit, setUnit] = useState<'kmh' | 'mph'>('kmh')
  const [loading, setLoading] = useState<boolean>(true)
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)

  const activeDriver =
    DRIVER_PROFILES.find((d) => d.number === selectedDriverNum) || DRIVER_PROFILES[0]

  // Fetch telemetry slice for selected driver & session
  const loadTelemetry = async () => {
    setLoading(true)
    const status = await openf1LiveClient.checkLiveTrackStatus()
    setLiveStatus(status)

    const res = await openf1LiveClient.fetchCarTelemetrySlice(
      selectedSessionKey,
      selectedDriverNum
    )

    setTelemetrySlice(res.data)
    setProvenance(res.provenance)
    setSelectedIndex(0)
    setLoading(false)
  }

  useEffect(() => {
    loadTelemetry()
  }, [selectedDriverNum, selectedSessionKey])

  // Continuous real-time live playback loop
  useEffect(() => {
    if (!isPlaying || telemetrySlice.length === 0) return

    const tickMs = Math.round(500 / playbackSpeed)
    const interval = setInterval(() => {
      setSelectedIndex((prev) => {
        if (prev >= telemetrySlice.length - 1) {
          return 0
        }
        return prev + 1
      })
    }, tickMs)

    return () => clearInterval(interval)
  }, [isPlaying, playbackSpeed, telemetrySlice])

  const currentReading = telemetrySlice[selectedIndex] || null
  const prevReading = selectedIndex > 0 ? telemetrySlice[selectedIndex - 1] : currentReading

  // Calculate deceleration / acceleration G-force
  const deltaSpeed =
    currentReading && prevReading ? currentReading.speed - prevReading.speed : 0
  const estimatedG = (deltaSpeed / 3.6 / 0.5 / 9.81).toFixed(1)

  // Max speed attained in loaded slice
  const maxSpeed = telemetrySlice.reduce(
    (max, pt) => (pt.speed > max ? pt.speed : max),
    0
  )

  const displayedSpeed = currentReading
    ? unit === 'kmh'
      ? currentReading.speed
      : Math.round(currentReading.speed * 0.621371)
    : 0

  // 15-LED RPM Shift Indicator (5 Green, 5 Yellow, 5 Red/Blue)
  const currentRpm = currentReading ? currentReading.rpm : 0
  const isShiftWarning = currentRpm >= 12500

  const getLedColor = (ledIndex: number) => {
    const threshold = 8200 + ledIndex * 300
    const active = currentRpm >= threshold

    if (!active) return 'bg-graphite-800'
    if (ledIndex < 5) return 'bg-[#2EDB7A]'
    if (ledIndex < 10) return 'bg-[#F5C400]'
    if (isShiftWarning) return 'bg-blue-400 animate-pulse'
    return 'bg-rosso'
  }

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6 select-none font-mono">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="OPENF1 AUTHENTIC STREAM // CAR TELEMETRY CHANNELS"
        title="TELEMETRY WORKSTATION"
        subtitle="Multi-channel real-time telemetry traces, powertrain sensor metrics, gear shifts, and braking analysis."
        contextBadge={
          provenance ? (
            <DataProvenanceBadge
              provenance={provenance}
              title={`Car #${activeDriver.number} // Session #${selectedSessionKey}`}
            />
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedSessionKey}
            onChange={(e) => setSelectedSessionKey(Number(e.target.value))}
            aria-label="Select Telemetry Session"
          >
            <option value={11407}>SÃO PAULO GP 2026 (#11407) - INTERLAGOS</option>
            <option value={9590}>MONZA GP 2024 (#9590) - FERRARI MONZA WIN</option>
            <option value={9472}>SAKHIR GP 2024 (#9472) - OPENF1 CLUSTER</option>
            <option value={9523}>MONACO GP 2024 (#9523) - MONACO VICTORY</option>
          </Select>

          <a
            href="#live-telemetry-ferrari"
            className="h-8 px-3 border border-rosso bg-rosso/10 text-rosso-bright font-display font-bold text-xs uppercase flex items-center gap-1.5 hover:bg-rosso hover:text-white transition-colors"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>DUAL FERRARI PIT WALL</span>
          </a>

          <Button
            variant="secondary"
            size="sm"
            onClick={loadTelemetry}
            isLoading={loading}
            aria-label="Reload authentic telemetry"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </PageHeader>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
        
        {/* Playback & Scrubbing Controller Bar */}
        <div className="p-3 border border-white/[0.08] bg-graphite-900 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2">
            <Button
              variant={isPlaying ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 mr-1" /> : <Play className="w-3.5 h-3.5 mr-1 fill-current" />}
              <span>{isPlaying ? 'PAUSE STREAM' : 'PLAY STREAM'}</span>
            </Button>

            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setSelectedIndex(0)
                setIsPlaying(true)
              }}
              title="Reset to Lap Start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>

            {/* Playback Speed Toggles */}
            <div className="flex items-center border border-white/[0.08] bg-graphite-800">
              {[0.5, 1, 2].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase transition-colors ${
                    playbackSpeed === spd ? 'bg-rosso text-white' : 'text-graphite-400 hover:text-white'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            {/* Metric/Imperial Unit Toggle */}
            <button
              onClick={() => setUnit(unit === 'kmh' ? 'mph' : 'kmh')}
              className="h-8 px-2.5 border border-white/[0.08] bg-graphite-800 text-white font-mono text-[10px] font-bold uppercase hover:border-white/[0.24] transition-colors"
            >
              {unit.toUpperCase()}
            </button>
          </div>

          {/* Timeline Scrubber */}
          <div className="flex-1 min-w-[260px] flex items-center gap-3">
            <span className="text-[10px] text-graphite-400 tabular-nums">
              POINT {selectedIndex + 1}/{telemetrySlice.length}
            </span>
            <input
              type="range"
              min="0"
              max={Math.max(0, telemetrySlice.length - 1)}
              value={selectedIndex}
              onChange={(e) => {
                setSelectedIndex(Number(e.target.value))
                setIsPlaying(false)
              }}
              className="flex-1 accent-rosso cursor-pointer h-1 bg-graphite-800"
            />
            <span className="text-[10px] text-graphite-300 tabular-nums">
              {currentReading?.date ? currentReading.date.substring(11, 23) : '00:00:00.000'}
            </span>
          </div>
        </div>

        {/* Steering Wheel Shift Lights (15 LEDs) */}
        <div className="p-3 border border-white/[0.08] bg-graphite-900 flex flex-col gap-2">
          <div className="flex items-center justify-between text-[10px] text-graphite-400 uppercase font-bold tracking-wider">
            <span>STEERING WHEEL SHIFT LEDS</span>
            <span className={`font-bold tabular-nums ${isShiftWarning ? 'text-blue-400 animate-pulse' : 'text-[#F5C400]'}`}>
              {isShiftWarning ? '⚠️ OPTIMAL UPSHIFT WINDOW' : `${currentRpm} RPM`}
            </span>
          </div>
          <div className="grid grid-cols-15 gap-1">
            {Array.from({ length: 15 }).map((_, i) => (
              <div
                key={i}
                className={`h-2.5 transition-colors duration-75 ${getLedColor(i)}`}
              />
            ))}
          </div>
        </div>

        {/* Telemetry Layout: 4 cols Driver Selector / 8 cols Telemetry & Traces */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Driver Selector & Live Profile (4 cols) */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="border border-white/[0.08] bg-graphite-900 p-4">
              <span className="text-[10px] font-bold text-graphite-400 uppercase tracking-wider block mb-3 pb-2 border-b border-white/[0.08]">
                TELEMETRY CAR SELECTOR
              </span>

              <div className="flex flex-col gap-1.5">
                {DRIVER_PROFILES.map((driver) => {
                  const isSelected = selectedDriverNum === driver.number
                  return (
                    <button
                      key={driver.number}
                      onClick={() => setSelectedDriverNum(driver.number)}
                      className={`p-2.5 border text-left transition-colors flex items-center justify-between ${
                        isSelected
                          ? 'border-rosso bg-graphite-800'
                          : 'border-white/[0.08] bg-graphite-800/40 hover:bg-graphite-800 hover:border-white/[0.2]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="w-1.5 h-6 shrink-0" style={{ backgroundColor: driver.color }} />
                        <div>
                          <span className="font-display font-bold text-sm text-white uppercase block leading-none">
                            {driver.name}
                          </span>
                          <span className="text-[10px] text-graphite-400 uppercase font-mono">
                            {driver.team}
                          </span>
                        </div>
                      </div>

                      <span
                        className="px-1.5 py-0.2 text-[10px] font-bold font-mono"
                        style={{ backgroundColor: driver.color, color: driver.textColor }}
                      >
                        #{driver.number}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Current Sample Stats */}
            {currentReading && (
              <div className="border border-white/[0.08] bg-graphite-900 p-4">
                <span className="text-[10px] font-bold text-graphite-400 uppercase tracking-wider block mb-3 pb-2 border-b border-white/[0.08]">
                  INSTANTANEOUS SENSORS
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 bg-graphite-800 border border-white/[0.05]">
                    <span className="text-[9px] text-graphite-400 block uppercase">VELOCITY</span>
                    <span className="font-bold text-white text-base tabular-nums">
                      {displayedSpeed} {unit.toUpperCase()}
                    </span>
                  </div>
                  <div className="p-2 bg-graphite-800 border border-white/[0.05]">
                    <span className="text-[9px] text-graphite-400 block uppercase">ENGINE RPM</span>
                    <span className="font-bold text-[#F5C400] text-base tabular-nums">
                      {currentReading.rpm}
                    </span>
                  </div>
                  <div className="p-2 bg-graphite-800 border border-white/[0.05]">
                    <span className="text-[9px] text-graphite-400 block uppercase">GEAR</span>
                    <span className="font-bold text-[#2EDB7A] text-base tabular-nums">
                      G{currentReading.n_gear}
                    </span>
                  </div>
                  <div className="p-2 bg-graphite-800 border border-white/[0.05]">
                    <span className="text-[9px] text-graphite-400 block uppercase">LONGITUDINAL G</span>
                    <span className="font-bold text-white text-base tabular-nums">
                      {estimatedG} G
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Stacked Synchronized Traces (8 cols) */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            
            {/* Speed Trace */}
            <div className="border border-white/[0.08] bg-graphite-900 p-4">
              <div className="flex items-center justify-between mb-2 text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-none bg-rosso" />
                  <span className="text-white font-bold uppercase tracking-wider">
                    GROUND SPEED ({unit.toUpperCase()})
                  </span>
                </div>
                <span className="text-graphite-400 text-[10px] tabular-nums">
                  PEAK: {unit === 'mph' ? Math.round(maxSpeed * 0.621371) : maxSpeed} {unit.toUpperCase()}
                </span>
              </div>

              <div className="h-44 w-full bg-black border border-white/[0.08] relative">
                {telemetrySlice.length > 0 ? (
                  <svg className="w-full h-full" preserveAspectRatio="none">
                    {/* Hairline Gridlines */}
                    <line x1="0" y1="25%" x2="100%" y2="25%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
                    <line x1="0" y1="75%" x2="100%" y2="75%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                    {/* Speed Polyline */}
                    <polyline
                      fill="none"
                      stroke={activeDriver.color}
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      points={telemetrySlice
                        .map((pt, i) => {
                          const x = (i / (telemetrySlice.length - 1)) * 100
                          const y = 100 - (pt.speed / 360) * 100
                          return `${x}%,${y}%`
                        })
                        .join(' ')}
                    />

                    {/* Synchronized Crosshair Marker */}
                    {currentReading && (
                      <rect
                        x={`calc(${(selectedIndex / (telemetrySlice.length - 1)) * 100}% - 3px)`}
                        y={`calc(${100 - (currentReading.speed / 360) * 100}% - 3px)`}
                        width="6"
                        height="6"
                        fill="#FFFFFF"
                        stroke={activeDriver.color}
                        strokeWidth="1.5"
                      />
                    )}
                  </svg>
                ) : null}
              </div>
            </div>

            {/* Throttle & Brake Stacked Trace */}
            <div className="border border-white/[0.08] bg-graphite-900 p-4">
              <div className="flex items-center justify-between mb-2 text-xs font-mono">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-[#2EDB7A] font-bold">
                    <span className="w-2 h-0.5 bg-[#2EDB7A]" /> THROTTLE (0-100%)
                  </span>
                  <span className="flex items-center gap-1.5 text-rosso font-bold">
                    <span className="w-2 h-0.5 bg-rosso" /> BRAKE
                  </span>
                </div>
                <span className="text-graphite-400 text-[10px]">PEDAL POSITION TELEMETRY</span>
              </div>

              <div className="h-32 w-full bg-black border border-white/[0.08] relative">
                {telemetrySlice.length > 0 ? (
                  <svg className="w-full h-full" preserveAspectRatio="none">
                    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                    {/* Throttle Polyline */}
                    <polyline
                      fill="none"
                      stroke="#2EDB7A"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      points={telemetrySlice
                        .map((pt, i) => {
                          const x = (i / (telemetrySlice.length - 1)) * 100
                          const y = 100 - (pt.throttle / 100) * 100
                          return `${x}%,${y}%`
                        })
                        .join(' ')}
                    />

                    {/* Brake Polyline */}
                    <polyline
                      fill="none"
                      stroke="#DC0000"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      points={telemetrySlice
                        .map((pt, i) => {
                          const x = (i / (telemetrySlice.length - 1)) * 100
                          const y = pt.brake > 0 ? 30 : 98
                          return `${x}%,${y}%`
                        })
                        .join(' ')}
                    />
                  </svg>
                ) : null}
              </div>
            </div>

            {/* Gear & RPM Stacked Trace */}
            <div className="border border-white/[0.08] bg-graphite-900 p-4">
              <div className="flex items-center justify-between mb-2 text-xs font-mono">
                <span className="text-white font-bold uppercase tracking-wider">
                  ICE REVOLUTIONS & TRANSMISSION GEAR RATIOS
                </span>
                <span className="text-[#F5C400] text-[10px] tabular-nums">
                  RPM: {currentReading?.rpm || 0}
                </span>
              </div>

              <div className="h-28 w-full bg-black border border-white/[0.08] relative">
                {telemetrySlice.length > 0 ? (
                  <svg className="w-full h-full" preserveAspectRatio="none">
                    <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

                    {/* RPM Polyline */}
                    <polyline
                      fill="none"
                      stroke="#F5C400"
                      strokeWidth="1.5"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                      points={telemetrySlice
                        .map((pt, i) => {
                          const x = (i / (telemetrySlice.length - 1)) * 100
                          const y = 100 - (pt.rpm / 13500) * 100
                          return `${x}%,${y}%`
                        })
                        .join(' ')}
                    />
                  </svg>
                ) : null}
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default LiveTelemetryView
