import React, { useState, useEffect } from 'react'
import {
  openf1LiveClient,
  type OpenF1CarDataPoint,
} from '../../services/openf1LiveClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import { StatBlock, StatGrid, Button, Select, Badge } from '../common'
import {
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
} from 'lucide-react'

export const FerrariTelemetryCommandView: React.FC = () => {
  const [selectedSessionKey, setSelectedSessionKey] = useState<number>(9590) // Monza GP 2024
  const [leclercTelemetry, setLeclercTelemetry] = useState<OpenF1CarDataPoint[]>([])
  const [hamiltonTelemetry, setHamiltonTelemetry] = useState<OpenF1CarDataPoint[]>([])
  const [scrubIndex, setScrubIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1)
  const [loading, setLoading] = useState(true)
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)

  const loadData = async () => {
    setLoading(true)
    const resLec = await openf1LiveClient.fetchCarTelemetrySlice(selectedSessionKey, 16)
    const resHam = await openf1LiveClient.fetchCarTelemetrySlice(selectedSessionKey, 44)

    setLeclercTelemetry(resLec.data)
    setHamiltonTelemetry(resHam.data)
    setProvenance(resLec.provenance)
    setScrubIndex(0)
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [selectedSessionKey])

  // Playback Loop
  useEffect(() => {
    if (!isPlaying) return
    const maxLen = Math.max(leclercTelemetry.length, hamiltonTelemetry.length)
    if (maxLen === 0) return

    const tickMs = Math.round(500 / playbackSpeed)
    const timer = setInterval(() => {
      setScrubIndex((prev) => {
        if (prev >= maxLen - 1) return 0
        return prev + 1
      })
    }, tickMs)

    return () => clearInterval(timer)
  }, [isPlaying, playbackSpeed, leclercTelemetry, hamiltonTelemetry])

  const leclercPt = leclercTelemetry[scrubIndex] || null
  const hamiltonPt = hamiltonTelemetry[scrubIndex] || null

  const deltaSpeed =
    leclercPt && hamiltonPt ? leclercPt.speed - hamiltonPt.speed : null
  const deltaRpm =
    leclercPt && hamiltonPt ? leclercPt.rpm - hamiltonPt.rpm : null

  const maxPoints = Math.max(leclercTelemetry.length, hamiltonTelemetry.length)

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6 select-none font-mono">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="CORSE CLIENTI // DUAL-CAR FERRARI PIT WALL TELEMETRY"
        title="DUAL FERRARI COMMAND"
        subtitle="Synchronized live telemetry channels and differential deltas for Charles Leclerc #16 and Lewis Hamilton #44."
        contextBadge={
          provenance ? (
            <DataProvenanceBadge
              provenance={provenance}
              title={`Ferrari #16 vs #44 // Session #${selectedSessionKey}`}
            />
          ) : undefined
        }
      >
        <div className="flex items-center gap-2">
          <Select
            value={selectedSessionKey}
            onChange={(e) => setSelectedSessionKey(Number(e.target.value))}
            aria-label="Select Dual Telemetry Session"
          >
            <option value={11407}>SÃO PAULO GP (#11407) - QUALIFYING</option>
            <option value={9590}>MONZA GP 2024 (#9590) - VICTORY LAP</option>
            <option value={9472}>SAKHIR GP 2024 (#9472) - OPENF1 CLUSTER</option>
            <option value={9523}>MONACO GP 2024 (#9523) - MONACO WIN</option>
          </Select>

          <a
            href="#live-telemetry"
            className="h-8 px-3 border border-white/[0.08] hover:border-white/[0.24] bg-graphite-900 text-graphite-300 hover:text-white flex items-center gap-1.5 font-display font-bold text-xs uppercase transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>FULL GRID</span>
          </a>
        </div>
      </PageHeader>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-6">
        
        {/* Playback Controls & Delta Readout Bar */}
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
                setScrubIndex(0)
                setIsPlaying(true)
              }}
              title="Reset to Start"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </Button>

            {/* Playback Speed Selectors */}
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
          </div>

          {/* Differential Speed & RPM Deltas */}
          <div className="flex items-center gap-6 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-graphite-400">DELTA VELOCITY:</span>
              <span
                className={`font-bold tabular-nums ${
                  deltaSpeed !== null && deltaSpeed > 0
                    ? 'text-rosso-bright'
                    : deltaSpeed !== null && deltaSpeed < 0
                    ? 'text-[#F5C400]'
                    : 'text-white'
                }`}
              >
                {deltaSpeed !== null
                  ? deltaSpeed > 0
                    ? `+${deltaSpeed} KM/H (LEC #16)`
                    : `${deltaSpeed} KM/H (HAM #44)`
                  : '—'}
              </span>
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              <span className="text-graphite-400">DELTA RPM:</span>
              <span className="font-bold text-white tabular-nums">
                {deltaRpm !== null ? (deltaRpm > 0 ? `+${deltaRpm}` : deltaRpm) : '—'}
              </span>
            </div>
          </div>

          {/* Scrubber */}
          <div className="w-full flex items-center gap-3 pt-2 border-t border-white/[0.05]">
            <span className="text-[10px] text-graphite-400 tabular-nums">
              SAMPLE {scrubIndex + 1}/{maxPoints}
            </span>
            <input
              type="range"
              min="0"
              max={Math.max(0, maxPoints - 1)}
              value={scrubIndex}
              onChange={(e) => {
                setScrubIndex(Number(e.target.value))
                setIsPlaying(false)
              }}
              className="flex-1 accent-rosso cursor-pointer h-1 bg-graphite-800"
            />
            <span className="text-[10px] text-graphite-300 tabular-nums">
              {leclercPt?.date ? leclercPt.date.substring(11, 23) : '00:00:00.000'}
            </span>
          </div>
        </div>

        {/* Dual Pilot Cockpits: Leclerc (#16) Left, Hamilton (#44) Right */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Pilot 1: Charles Leclerc (#16) */}
          <div className="border border-white/[0.08] bg-graphite-900 border-l-2 border-l-rosso p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <span className="font-display font-bold text-3xl text-rosso tabular-nums leading-none">
                    #16
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-xl text-white uppercase leading-none">
                      CHARLES LECLERC
                    </h3>
                    <span className="text-[10px] text-graphite-400 uppercase font-mono">
                      SCUDERIA FERRARI HP // SF-24
                    </span>
                  </div>
                </div>
                <Badge variant={leclercPt ? 'rosso' : 'default'} size="sm">
                  {leclercPt ? 'TELEMETRY LIVE' : 'NO DATA'}
                </Badge>
              </div>

              {/* Instantaneous Instrument Readouts */}
              <div className="grid grid-cols-4 gap-2 text-center mb-4">
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">SPEED</span>
                  <span className="font-display font-bold text-2xl text-white tabular-nums block">
                    {leclercPt ? leclercPt.speed : '—'}
                  </span>
                  <span className="text-[9px] text-rosso font-bold">KM/H</span>
                </div>
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">THROTTLE</span>
                  <span className="font-display font-bold text-2xl text-[#2EDB7A] tabular-nums block">
                    {leclercPt ? `${leclercPt.throttle}%` : '—'}
                  </span>
                  <span className="text-[9px] text-[#2EDB7A]">PEDAL</span>
                </div>
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">BRAKE</span>
                  <span className="font-display font-bold text-2xl text-rosso tabular-nums block">
                    {leclercPt ? (leclercPt.brake > 0 ? `${leclercPt.brake}%` : '0%') : '—'}
                  </span>
                  <span className="text-[9px] text-rosso">BAR</span>
                </div>
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">GEAR</span>
                  <span className="font-display font-bold text-2xl text-[#F5C400] tabular-nums block">
                    {leclercPt ? leclercPt.n_gear : '—'}
                  </span>
                  <span className="text-[9px] text-[#F5C400]">RATIO</span>
                </div>
              </div>

              <div className="p-2.5 bg-graphite-800 border border-white/[0.05] flex items-center justify-between text-xs">
                <span className="text-graphite-400">ENGINE RPM:</span>
                <span className="font-bold text-white tabular-nums">{leclercPt?.rpm || 0} RPM</span>
              </div>
            </div>
          </div>

          {/* Pilot 2: Lewis Hamilton (#44) */}
          <div className="border border-white/[0.08] bg-graphite-900 border-l-2 border-l-[#F5C400] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <span className="font-display font-bold text-3xl text-[#F5C400] tabular-nums leading-none">
                    #44
                  </span>
                  <div>
                    <h3 className="font-display font-bold text-xl text-white uppercase leading-none">
                      LEWIS HAMILTON
                    </h3>
                    <span className="text-[10px] text-graphite-400 uppercase font-mono">
                      SCUDERIA FERRARI HP // SF-24
                    </span>
                  </div>
                </div>
                <Badge variant={hamiltonPt ? 'yellow' : 'default'} size="sm">
                  {hamiltonPt ? 'TELEMETRY LIVE' : 'NO DATA'}
                </Badge>
              </div>

              {/* Instantaneous Instrument Readouts */}
              <div className="grid grid-cols-4 gap-2 text-center mb-4">
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">SPEED</span>
                  <span className="font-display font-bold text-2xl text-white tabular-nums block">
                    {hamiltonPt ? hamiltonPt.speed : '—'}
                  </span>
                  <span className="text-[9px] text-[#F5C400] font-bold">KM/H</span>
                </div>
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">THROTTLE</span>
                  <span className="font-display font-bold text-2xl text-[#2EDB7A] tabular-nums block">
                    {hamiltonPt ? `${hamiltonPt.throttle}%` : '—'}
                  </span>
                  <span className="text-[9px] text-[#2EDB7A]">PEDAL</span>
                </div>
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">BRAKE</span>
                  <span className="font-display font-bold text-2xl text-rosso tabular-nums block">
                    {hamiltonPt ? (hamiltonPt.brake > 0 ? `${hamiltonPt.brake}%` : '0%') : '—'}
                  </span>
                  <span className="text-[9px] text-rosso">BAR</span>
                </div>
                <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                  <span className="text-[9px] text-graphite-400 block uppercase">GEAR</span>
                  <span className="font-display font-bold text-2xl text-[#F5C400] tabular-nums block">
                    {hamiltonPt ? hamiltonPt.n_gear : '—'}
                  </span>
                  <span className="text-[9px] text-[#F5C400]">RATIO</span>
                </div>
              </div>

              <div className="p-2.5 bg-graphite-800 border border-white/[0.05] flex items-center justify-between text-xs">
                <span className="text-graphite-400">ENGINE RPM:</span>
                <span className="font-bold text-white tabular-nums">{hamiltonPt?.rpm || 0} RPM</span>
              </div>
            </div>
          </div>

        </div>

        {/* Dual Telemetry Overlay Comparison Chart */}
        <div className="border border-white/[0.08] bg-graphite-900 p-5">
          <div className="flex items-center justify-between mb-3 border-b border-white/[0.08] pb-2 text-xs">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-rosso font-bold">
                <span className="w-2.5 h-0.5 bg-rosso" /> #16 LECLERC (SPEED)
              </span>
              <span className="flex items-center gap-1.5 text-[#F5C400] font-bold">
                <span className="w-2.5 h-0.5 bg-[#F5C400]" /> #44 HAMILTON (SPEED)
              </span>
            </div>
            <span className="text-graphite-400 text-[10px]">DISTANCE DOMAIN TRACE OVERLAY</span>
          </div>

          <div className="h-56 w-full bg-black border border-white/[0.08] relative">
            <svg className="w-full h-full" preserveAspectRatio="none">
              {/* Hairlines */}
              <line x1="0" y1="25%" x2="100%" y2="25%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <line x1="0" y1="50%" x2="100%" y2="50%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <line x1="0" y1="75%" x2="100%" y2="75%" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />

              {/* Leclerc Trace (Rosso) */}
              {leclercTelemetry.length > 0 && (
                <polyline
                  fill="none"
                  stroke="#DC0000"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  points={leclercTelemetry
                    .map((pt, i) => {
                      const x = (i / (maxPoints - 1)) * 100
                      const y = 100 - (pt.speed / 360) * 100
                      return `${x}%,${y}%`
                    })
                    .join(' ')}
                />
              )}

              {/* Hamilton Trace (Yellow) */}
              {hamiltonTelemetry.length > 0 && (
                <polyline
                  fill="none"
                  stroke="#F5C400"
                  strokeWidth="1.5"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                  points={hamiltonTelemetry
                    .map((pt, i) => {
                      const x = (i / (maxPoints - 1)) * 100
                      const y = 100 - (pt.speed / 360) * 100
                      return `${x}%,${y}%`
                    })
                    .join(' ')}
                />
              )}

              {/* Synchronized Crosshair Marker */}
              {leclercPt && (
                <rect
                  x={`calc(${(scrubIndex / (maxPoints - 1)) * 100}% - 3px)`}
                  y={`calc(${100 - (leclercPt.speed / 360) * 100}% - 3px)`}
                  width="6"
                  height="6"
                  fill="#FFFFFF"
                  stroke="#DC0000"
                  strokeWidth="1.5"
                />
              )}
            </svg>
          </div>
        </div>

      </div>
    </div>
  )
}

export default FerrariTelemetryCommandView
