import React, { useState, useEffect, useMemo } from 'react'
import { DRIVERS, type Driver } from '../../data/f1Data'
import { f1LiveApiClient, type F1LiveDriverTiming, type F1LiveTimingResponse } from '../../services/f1LiveApiClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import {
  Activity,
  ChevronLeft,
  Gauge,
  CheckCircle2,
  GitCompare,
} from 'lucide-react'

export const TelemetryCompareView: React.FC = () => {
  const [driverAId, setDriverAId] = useState<string>('max-verstappen')
  const [driverBId, setDriverBId] = useState<string>('lewis-hamilton')

  const [timingResponse, setTimingResponse] = useState<F1LiveTimingResponse | null>(null)
  const [carDataA, setCarDataA] = useState<{
    rpm: number | null
    speed: number | null
    gear: number | null
    throttle: number | null
    brake: number | null
    drs: number | null
  } | null>(null)
  const [carDataB, setCarDataB] = useState<{
    rpm: number | null
    speed: number | null
    gear: number | null
    throttle: number | null
    brake: number | null
    drs: number | null
  } | null>(null)
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)
  const [sessionName, setSessionName] = useState<string>('Qualifying')
  const [isLiveSession, setIsLiveSession] = useState<boolean>(false)
  const [loading, setLoading] = useState<boolean>(true)

  const driverA: Driver = DRIVERS.find((d) => d.id === driverAId) || DRIVERS[2] // Max Verstappen
  const driverB: Driver = DRIVERS.find((d) => d.id === driverBId) || DRIVERS[1] // Lewis Hamilton

  // Match driver timing in the session by number, acronym, or surname
  const findDriverTiming = (driver: Driver, drivers: F1LiveDriverTiming[]): F1LiveDriverTiming | null => {
    if (!drivers || drivers.length === 0) return null
    const targetNum = String(driver.number)
    const targetCode = driver.code.toUpperCase()
    const surname = driver.name.split(' ').pop()?.toUpperCase() || ''

    return (
      drivers.find(
        (d) =>
          d.driver_number === targetNum ||
          (d.acronym && d.acronym.toUpperCase() === targetCode) ||
          (surname && d.name && d.name.toUpperCase().includes(surname))
      ) || null
    )
  }

  // Load genuine session telemetry
  useEffect(() => {
    let mounted = true
    const loadTelemetry = async () => {
      setLoading(true)
      try {
        const timing = await f1LiveApiClient.getTiming()
        if (!mounted) return

        if (timing) {
          setTimingResponse(timing)
          setProvenance(timing.provenance)
          setSessionName(timing.session || 'Qualifying')
          setIsLiveSession(Boolean(timing.live))

          const matchedA = findDriverTiming(driverA, timing.drivers)
          const matchedB = findDriverTiming(driverB, timing.drivers)

          // Fetch individual SECU sensor channels
          const [carA, carB] = await Promise.all([
            f1LiveApiClient.getCarTelemetry(matchedA?.driver_number || driverA.number),
            f1LiveApiClient.getCarTelemetry(matchedB?.driver_number || driverB.number),
          ])

          if (!mounted) return
          setCarDataA(carA?.telemetry || matchedA?.telemetry || null)
          setCarDataB(carB?.telemetry || matchedB?.telemetry || null)
        }
      } catch (err) {
        console.warn('[TelemetryCompareView] Failed to load telemetry:', err)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadTelemetry()
    const interval = setInterval(loadTelemetry, 800)
    return () => {
      mounted = false
      clearInterval(interval)
    }
  }, [driverAId, driverBId])

  const timingA = useMemo(
    () => (timingResponse ? findDriverTiming(driverA, timingResponse.drivers) : null),
    [timingResponse, driverA]
  )
  const timingB = useMemo(
    () => (timingResponse ? findDriverTiming(driverB, timingResponse.drivers) : null),
    [timingResponse, driverB]
  )

  // Channel readings (Zero Fabrication: If unavailable, outputs null)
  const speedA = carDataA?.speed ?? timingA?.telemetry?.speed ?? null
  const speedB = carDataB?.speed ?? timingB?.telemetry?.speed ?? null

  const throttleA = carDataA?.throttle ?? timingA?.telemetry?.throttle ?? null
  const throttleB = carDataB?.throttle ?? timingB?.telemetry?.throttle ?? null

  const brakeA = carDataA?.brake ?? timingA?.telemetry?.brake ?? null
  const brakeB = carDataB?.brake ?? timingB?.telemetry?.brake ?? null

  const rpmA = carDataA?.rpm ?? timingA?.telemetry?.rpm ?? null
  const rpmB = carDataB?.rpm ?? timingB?.telemetry?.rpm ?? null

  const gearA = carDataA?.gear ?? timingA?.telemetry?.gear ?? null
  const gearB = carDataB?.gear ?? timingB?.telemetry?.gear ?? null

  const drsA = carDataA?.drs ?? timingA?.telemetry?.drs ?? null
  const drsB = carDataB?.drs ?? timingB?.telemetry?.drs ?? null

  // Delta helpers
  const speedDelta = speedA !== null && speedB !== null ? speedA - speedB : null
  const throttleDelta = throttleA !== null && throttleB !== null ? throttleA - throttleB : null
  const rpmDelta = rpmA !== null && rpmB !== null ? rpmA - rpmB : null

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="TELEMETRY COMPARISON"
          subtitle="AUTHENTIC CAR SENSOR CHANNELS & MULTI-DRIVER DELTAS"
          context={
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[var(--graphite-300)] uppercase tracking-wider">
                {sessionName} // {isLiveSession ? 'LIVE SECU FEED' : 'SESSION ARCHIVE'}
              </span>
              <a href="#pitwall">
                <Button variant="secondary" size="sm" icon={<ChevronLeft className="w-3.5 h-3.5" />}>
                  PIT WALL
                </Button>
              </a>
            </div>
          }
        />

        {/* Quick Duel Select Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 p-3 bg-[var(--graphite-900)] border border-white/10 text-xs font-mono">
          <div className="flex items-center gap-2">
            <GitCompare className="w-4 h-4 text-[var(--rosso)]" />
            <span className="text-[var(--graphite-300)] uppercase tracking-wider text-[11px]">DUEL PRESETS:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setDriverAId('max-verstappen')
                setDriverBId('lewis-hamilton')
              }}
              className={`px-3 py-1.5 border text-xs font-bold font-mono transition-colors ${
                driverAId === 'max-verstappen' && driverBId === 'lewis-hamilton'
                  ? 'bg-[var(--rosso)]/15 border-[var(--rosso)] text-white'
                  : 'bg-[var(--graphite-800)] border-white/10 text-[var(--graphite-300)] hover:text-white'
              }`}
            >
              VERSTAPPEN (#1) VS HAMILTON (#44)
            </button>
            <button
              onClick={() => {
                setDriverAId('charles-leclerc')
                setDriverBId('lewis-hamilton')
              }}
              className={`px-3 py-1.5 border text-xs font-bold font-mono transition-colors ${
                driverAId === 'charles-leclerc' && driverBId === 'lewis-hamilton'
                  ? 'bg-[var(--rosso)]/15 border-[var(--rosso)] text-white'
                  : 'bg-[var(--graphite-800)] border-white/10 text-[var(--graphite-300)] hover:text-white'
              }`}
            >
              LECLERC (#16) VS HAMILTON (#44)
            </button>
            <button
              onClick={() => {
                setDriverAId('max-verstappen')
                setDriverBId('lando-norris')
              }}
              className={`px-3 py-1.5 border text-xs font-bold font-mono transition-colors ${
                driverAId === 'max-verstappen' && driverBId === 'lando-norris'
                  ? 'bg-[var(--rosso)]/15 border-[var(--rosso)] text-white'
                  : 'bg-[var(--graphite-800)] border-white/10 text-[var(--graphite-300)] hover:text-white'
              }`}
            >
              VERSTAPPEN (#1) VS NORRIS (#4)
            </button>
          </div>
        </div>

        {/* Provenance Badge */}
        {provenance && (
          <div className="mb-6">
            <DataProvenanceBadge
              provenance={provenance}
              title={`SECU Comparison // ${sessionName} (${isLiveSession ? 'LIVE TELEMETRY STREAM' : 'HISTORICAL SECU AUDIT'})`}
            />
          </div>
        )}

        {/* Driver Selector Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 font-mono text-xs">
          {/* Driver A Selector */}
          <div className="p-4 bg-[var(--graphite-900)] border-l-2 border-l-[var(--rosso)] border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[var(--rosso)] font-bold uppercase tracking-wider text-[11px]">
                DRIVER 1 // BENCHMARK (A)
              </label>
              <span className="text-[10px] text-[var(--graphite-400)]">SECU CHANNEL A</span>
            </div>
            <select
              value={driverAId}
              onChange={(e) => setDriverAId(e.target.value)}
              className="w-full bg-[var(--graphite-800)] border border-white/15 px-3 py-2 text-white font-mono text-xs uppercase tracking-wider focus:outline-none focus:border-[var(--rosso)] cursor-pointer"
            >
              {DRIVERS.map((d) => (
                <option key={d.id} value={d.id}>
                  #{d.number} {d.name.toUpperCase()} ({d.team.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* Driver B Selector */}
          <div className="p-4 bg-[var(--graphite-900)] border-l-2 border-l-[var(--blue)] border border-white/10">
            <div className="flex items-center justify-between mb-2">
              <label className="text-[var(--blue)] font-bold uppercase tracking-wider text-[11px]">
                DRIVER 2 // COMPARISON (B)
              </label>
              <span className="text-[10px] text-[var(--graphite-400)]">SECU CHANNEL B</span>
            </div>
            <select
              value={driverBId}
              onChange={(e) => setDriverBId(e.target.value)}
              className="w-full bg-[var(--graphite-800)] border border-white/15 px-3 py-2 text-white font-mono text-xs uppercase tracking-wider focus:outline-none focus:border-[var(--blue)] cursor-pointer"
            >
              {DRIVERS.map((d) => (
                <option key={d.id} value={d.id}>
                  #{d.number} {d.name.toUpperCase()} ({d.team.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Car Sensor Channels Comparison */}
        <div className="p-6 bg-[var(--graphite-900)] border border-white/10 mb-6 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-[var(--rosso)]" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-tight">
                AUTHENTIC SENSOR CHANNELS // {sessionName.toUpperCase()}
              </h2>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-[var(--graphite-300)]">
              <span className="w-1.5 h-1.5 bg-emerald-500" />
              <span>FOM SECU TELEMETRY · ZERO SYNTHETIC CURVES</span>
            </div>
          </div>

          {/* Side-by-side Telemetry Channel Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Driver A Telemetry Status */}
            <div className="md:col-span-3 flex flex-col items-center md:items-start p-4 bg-[var(--graphite-800)] border border-white/10">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-display font-extrabold text-[var(--rosso)] tabular-nums">#{driverA.number}</span>
                <span className="text-xs text-[var(--graphite-400)] font-mono">PRIMARY</span>
              </div>
              <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mt-1">{driverA.name}</h3>
              <span className="text-[var(--graphite-300)] text-[11px]">{driverA.team}</span>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 bg-[var(--ink)] border border-white/10 text-[var(--graphite-200)] tabular-nums">
                  P{timingA?.position || '—'}
                </span>
                <span className="text-[10px] px-2 py-0.5 bg-[var(--ink)] border border-white/10 text-[var(--graphite-200)]">
                  TYRE: {timingA?.tyre_compound || '—'}
                </span>
              </div>
            </div>

            {/* Channels & Deltas Center */}
            <div className="md:col-span-6 flex flex-col gap-2">
              {/* Speed */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">
                  {speedA !== null ? `${speedA} KM/H` : '—'}
                </span>
                <div className="flex flex-col items-center">
                  <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider">SPEED</span>
                  {speedDelta !== null && (
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums ${
                        speedDelta > 0 ? 'text-[var(--rosso)]' : speedDelta < 0 ? 'text-[var(--blue)]' : 'text-[var(--graphite-400)]'
                      }`}
                    >
                      {speedDelta > 0 ? `+${speedDelta} (A)` : `${speedDelta} (B)`}
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">
                  {speedB !== null ? `${speedB} KM/H` : '—'}
                </span>
              </div>

              {/* Throttle */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">
                  {throttleA !== null ? `${throttleA}%` : '—'}
                </span>
                <div className="flex flex-col items-center">
                  <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider">THROTTLE</span>
                  {throttleDelta !== null && (
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums ${
                        throttleDelta > 0 ? 'text-[var(--rosso)]' : throttleDelta < 0 ? 'text-[var(--blue)]' : 'text-[var(--graphite-400)]'
                      }`}
                    >
                      {throttleDelta > 0 ? `+${throttleDelta}%` : `${throttleDelta}%`}
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">
                  {throttleB !== null ? `${throttleB}%` : '—'}
                </span>
              </div>

              {/* Brake */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">
                  {brakeA !== null ? (brakeA > 0 ? `${brakeA}%` : 'OFF') : '—'}
                </span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">BRAKE</span>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">
                  {brakeB !== null ? (brakeB > 0 ? `${brakeB}%` : 'OFF') : '—'}
                </span>
              </div>

              {/* Gear */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">
                  {gearA !== null ? (gearA === 0 ? 'N' : `G${gearA}`) : '—'}
                </span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">GEAR</span>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">
                  {gearB !== null ? (gearB === 0 ? 'N' : `G${gearB}`) : '—'}
                </span>
              </div>

              {/* Engine RPM */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">
                  {rpmA !== null ? `${rpmA}` : '—'}
                </span>
                <div className="flex flex-col items-center">
                  <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider">RPM</span>
                  {rpmDelta !== null && (
                    <span
                      className={`text-[10px] font-mono font-bold tabular-nums ${
                        rpmDelta > 0 ? 'text-[var(--rosso)]' : rpmDelta < 0 ? 'text-[var(--blue)]' : 'text-[var(--graphite-400)]'
                      }`}
                    >
                      {rpmDelta > 0 ? `+${rpmDelta}` : `${rpmDelta}`}
                    </span>
                  )}
                </div>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">
                  {rpmB !== null ? `${rpmB}` : '—'}
                </span>
              </div>

              {/* DRS */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span
                  className={`font-mono font-bold text-xs text-left ${
                    drsA !== null && drsA > 0 ? 'text-emerald-400' : 'text-[var(--graphite-400)]'
                  }`}
                >
                  {drsA !== null ? (drsA > 0 ? 'ACTIVE' : 'OFF') : '—'}
                </span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">DRS STATUS</span>
                <span
                  className={`font-mono font-bold text-xs text-right ${
                    drsB !== null && drsB > 0 ? 'text-emerald-400' : 'text-[var(--graphite-400)]'
                  }`}
                >
                  {drsB !== null ? (drsB > 0 ? 'ACTIVE' : 'OFF') : '—'}
                </span>
              </div>

              {/* Best Lap Time */}
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-xs tabular-nums text-left">
                  {timingA?.best_lap_time || '—'}
                </span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">BEST LAP</span>
                <span className="font-mono font-bold text-[var(--blue)] text-xs tabular-nums text-right">
                  {timingB?.best_lap_time || '—'}
                </span>
              </div>
            </div>

            {/* Driver B Telemetry Status */}
            <div className="md:col-span-3 flex flex-col items-center md:items-end p-4 bg-[var(--graphite-800)] border border-white/10">
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-[var(--graphite-400)] font-mono">COMPARISON</span>
                <span className="text-4xl font-display font-extrabold text-[var(--blue)] tabular-nums">#{driverB.number}</span>
              </div>
              <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mt-1">{driverB.name}</h3>
              <span className="text-[var(--graphite-300)] text-[11px]">{driverB.team}</span>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-[10px] px-2 py-0.5 bg-[var(--ink)] border border-white/10 text-[var(--graphite-200)] tabular-nums">
                  P{timingB?.position || '—'}
                </span>
                <span className="text-[10px] px-2 py-0.5 bg-[var(--ink)] border border-white/10 text-[var(--graphite-200)]">
                  TYRE: {timingB?.tyre_compound || '—'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Head-to-Head Statistics Comparison Card (Preserved Career Metrics) */}
        <div className="p-6 bg-[var(--graphite-900)] border border-white/10 mb-6 font-mono text-xs">
          <div className="border-b border-white/10 pb-4 mb-6">
            <h2 className="font-display font-bold text-lg text-white uppercase tracking-tight">
              CAREER HEAD-TO-HEAD BENCHMARK
            </h2>
            <p className="text-[var(--graphite-400)] text-xs">OFFICIAL FIA CAREER METRIC TOTALS</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Driver A Profile */}
            <div className="md:col-span-3 text-center md:text-left flex flex-col items-center md:items-start">
              <span className="text-4xl font-display font-extrabold text-[var(--rosso)] tabular-nums">#{driverA.number}</span>
              <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight">{driverA.name}</h3>
              <span className="font-mono text-xs text-[var(--graphite-300)]">{driverA.team}</span>
            </div>

            {/* Metrics Center */}
            <div className="md:col-span-6 flex flex-col gap-2">
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">{driverA.wins}</span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">GRAND PRIX WINS</span>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">{driverB.wins}</span>
              </div>
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">{driverA.poles}</span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">POLE POSITIONS</span>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">{driverB.poles}</span>
              </div>
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">{driverA.podiums}</span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">PODIUM FINISHES</span>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">{driverB.podiums}</span>
              </div>
              <div className="grid grid-cols-3 items-center bg-[var(--graphite-800)] p-2.5 border border-white/10">
                <span className="font-mono font-bold text-[var(--rosso)] text-sm tabular-nums text-left">{driverA.careerPoints}</span>
                <span className="text-[var(--graphite-400)] uppercase text-[10px] tracking-wider text-center">CAREER POINTS</span>
                <span className="font-mono font-bold text-[var(--blue)] text-sm tabular-nums text-right">{driverB.careerPoints}</span>
              </div>
            </div>

            {/* Driver B Profile */}
            <div className="md:col-span-3 text-center md:text-right flex flex-col items-center md:items-end">
              <span className="text-4xl font-display font-extrabold text-[var(--blue)] tabular-nums">#{driverB.number}</span>
              <h3 className="font-display font-bold text-lg text-white uppercase tracking-tight">{driverB.name}</h3>
              <span className="font-mono text-xs text-[var(--graphite-300)]">{driverB.team}</span>
            </div>
          </div>
        </div>

        {/* Speed vs Distance Overlay Status Card */}
        <div className="p-6 bg-[var(--graphite-900)] border border-white/10 font-mono text-xs">
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
            <h3 className="font-display font-bold text-base text-white uppercase tracking-tight">
              TELEMETRY SPECIFICATION & PROVENANCE
            </h3>
            <span className="text-[var(--graphite-400)] text-[11px]">DISCRETE SECU RECORDING</span>
          </div>

          <div className="p-6 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center text-center gap-2">
            <Activity className="w-6 h-6 text-[var(--rosso)] mb-1" />
            <span className="font-mono font-bold text-white text-xs uppercase tracking-wider">
              {isLiveSession
                ? 'CONTINUOUS LIVE CAR SENSOR TELEMETRY STREAMING'
                : 'HISTORICAL SECU CHANNELS DISPLAYED FROM SESSION LOGS'}
            </span>
            <p className="text-[var(--graphite-300)] text-xs max-w-xl leading-relaxed">
              Car channels (Speed, Throttle, Brake, Gear, RPM, DRS) are sourced directly from verified telemetry feeds ({sessionName}). Under strict motorsport telemetry standards, discrete sensor measurements are rendered faithfully without synthetic spline fabrication.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TelemetryCompareView
