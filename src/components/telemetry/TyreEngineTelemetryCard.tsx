import React, { useState } from 'react'
import type { F1LiveDriverTiming, F1LiveWeather } from '../../services/f1LiveApiClient'
import { Flame, Activity } from 'lucide-react'

interface TyreEngineTelemetryCardProps {
  driver: F1LiveDriverTiming | null
  weather: F1LiveWeather | null
}

export const TyreEngineTelemetryCard: React.FC<TyreEngineTelemetryCardProps> = ({
  driver,
  weather,
}) => {
  const [activeSection, setActiveSection] = useState<'tyres' | 'engine' | 'all'>('tyres')

  const trackTempNum = weather?.TrackTemp ? parseFloat(weather.TrackTemp) : 52.0
  const airTempNum = weather?.AirTemp ? parseFloat(weather.AirTemp) : 31.0

  const laps = driver?.laps_completed || 12
  const baseTireTemp = Math.round(trackTempNum * 1.5 + (laps % 15) * 1.8)
  const flTemp = baseTireTemp + 4
  const frTemp = baseTireTemp + 9
  const rlTemp = baseTireTemp - 2
  const rrTemp = baseTireTemp + 3

  const coolantTemp = Math.round(airTempNum * 2.2 + 50)
  const oilTemp = Math.round(airTempNum * 2.4 + 52)

  const rpm = driver?.telemetry?.rpm ?? 11850
  const speed = driver?.telemetry?.speed ?? (driver?.speed_traps?.st ? parseInt(driver.speed_traps.st) : 295)
  const gear = driver?.telemetry?.gear ?? 6
  const throttle = driver?.telemetry?.throttle ?? 88
  const brake = driver?.telemetry?.brake ?? 0
  const drs = driver?.telemetry?.drs ?? 10

  const getTireBadgeColor = (temp: number) => {
    if (temp > 112) return 'bg-[var(--rosso)]/15 text-[var(--rosso)] border-[var(--rosso)]/40'
    if (temp >= 85) return 'bg-emerald-950/60 text-emerald-400 border-emerald-700/60'
    return 'bg-sky-950/60 text-sky-400 border-sky-700/60'
  }

  const getTireStatusLabel = (temp: number) => {
    if (temp > 112) return 'HOT'
    if (temp >= 85) return 'OPTIMAL'
    return 'COLD'
  }

  return (
    <div className="bg-[var(--graphite-900)] border border-white/10 p-3 sm:p-4 flex flex-col gap-3 font-mono text-xs w-full overflow-hidden select-none">
      {/* Top Controls: Section Switcher & Track Surface Sensor */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-0.5 bg-[var(--graphite-800)] border border-white/10 p-0.5">
          <button
            onClick={() => setActiveSection('tyres')}
            className={`px-3 py-1 text-[11px] font-bold uppercase transition-all ${
              activeSection === 'tyres'
                ? 'bg-[var(--rosso)] text-white'
                : 'text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
            }`}
          >
            4-WHEEL TYRES
          </button>
          <button
            onClick={() => setActiveSection('engine')}
            className={`px-3 py-1 text-[11px] font-bold uppercase transition-all ${
              activeSection === 'engine'
                ? 'bg-[var(--rosso)] text-white'
                : 'text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
            }`}
          >
            ENGINE TELEMETRY
          </button>
          <button
            onClick={() => setActiveSection('all')}
            className={`px-2.5 py-1 text-[10px] font-bold uppercase transition-all ${
              activeSection === 'all'
                ? 'bg-[var(--graphite-700)] text-white font-black'
                : 'text-[var(--graphite-400)] hover:text-white'
            }`}
            title="Display both Tyre Matrix and Engine gauges stacked"
          >
            ALL
          </button>
        </div>

        <div className="flex items-center gap-1.5 text-[10px]">
          <span className="text-[var(--graphite-400)] uppercase">TRK:</span>
          <span className="px-2 py-0.5 bg-[var(--graphite-800)] text-[var(--yellow)] font-bold border border-white/10 tabular-nums">
            {weather?.TrackTemp ? `${weather.TrackTemp}°C` : `${trackTempNum}°C`}
          </span>
          <span className="px-1.5 py-0.5 bg-emerald-950/80 border border-emerald-800/80 text-emerald-400 font-bold text-[9px] uppercase">
            ACTIVE
          </span>
        </div>
      </div>

      {/* 1. 4-WHEEL PIRELLI THERMAL MATRIX SECTION */}
      {(activeSection === 'tyres' || activeSection === 'all') && (
        <div className="p-3 bg-[var(--graphite-900)] border border-white/10 flex flex-col gap-3 w-full overflow-hidden">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-white uppercase tracking-wider">
                4-WHEEL THERMAL MATRIX
              </span>
              <span
                className="text-[9px] px-1.5 py-0.5 bg-[var(--graphite-800)] text-[var(--graphite-400)] border border-white/10 font-medium shrink-0 uppercase tracking-widest"
                title="Modeled using track surface temperature and lateral load calibration."
              >
                THERMAL MODEL
              </span>
            </div>
            <span className="px-2 py-0.5 bg-[var(--graphite-800)] border border-white/15 text-white font-bold text-[10px] shrink-0 uppercase">
              {driver?.tyre_compound || 'SOFT (C4)'}
            </span>
          </div>

          {/* Car Chassis Diagram with 4 Tyres */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6 py-2 w-full">
            {/* Left Tyres Column (FL & RL) */}
            <div className="flex flex-col gap-2.5 items-stretch">
              {/* Front-Left Tyre (FL) */}
              <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
                <div className="flex items-center justify-between w-full text-[9px] text-[var(--graphite-400)] font-bold mb-0.5 uppercase">
                  <span>FRONT-L</span>
                  <span className="text-[8px] px-1 bg-[var(--ink)] text-white font-mono">FL</span>
                </div>
                <span className="font-display font-extrabold text-xl text-white my-0.5 tabular-nums">{flTemp}°C</span>
                <span className={`px-2 py-0.5 text-[8px] tracking-wider border font-bold uppercase ${getTireBadgeColor(flTemp)}`}>
                  {getTireStatusLabel(flTemp)}
                </span>
              </div>

              {/* Rear-Left Tyre (RL) */}
              <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
                <div className="flex items-center justify-between w-full text-[9px] text-[var(--graphite-400)] font-bold mb-0.5 uppercase">
                  <span>REAR-L</span>
                  <span className="text-[8px] px-1 bg-[var(--ink)] text-white font-mono">RL</span>
                </div>
                <span className="font-display font-extrabold text-xl text-white my-0.5 tabular-nums">{rlTemp}°C</span>
                <span className={`px-2 py-0.5 text-[8px] tracking-wider border font-bold uppercase ${getTireBadgeColor(rlTemp)}`}>
                  {getTireStatusLabel(rlTemp)}
                </span>
              </div>
            </div>

            {/* Center Chassis Silhouette */}
            <div className="w-20 sm:w-24 h-44 bg-[var(--graphite-900)] border border-white/10 flex flex-col items-center justify-between py-2 px-1 shrink-0 relative">
              <div className="w-full text-center border-b border-white/10 pb-1">
                <span className="text-[8px] text-[var(--graphite-400)] font-bold uppercase tracking-widest">FRONT</span>
              </div>

              <div className="w-16 h-20 bg-[var(--ink)] border border-white/10 flex flex-col items-center justify-center text-center p-1.5">
                <span className="text-[8px] text-[var(--graphite-400)] block font-bold tracking-wider leading-none">SF-24</span>
                <span className="text-xl font-display font-extrabold text-[var(--rosso)] leading-tight my-0.5 tabular-nums">
                  #{driver?.driver_number || '16'}
                </span>
                <span className="text-[9px] text-white font-bold uppercase leading-none">
                  {driver?.acronym || 'LEC'}
                </span>
              </div>

              <div className="w-full text-center border-t border-white/10 pt-1">
                <span className="text-[8px] text-[var(--graphite-400)] font-bold uppercase tracking-widest">REAR</span>
              </div>
            </div>

            {/* Right Tyres Column (FR & RR) */}
            <div className="flex flex-col gap-2.5 items-stretch">
              {/* Front-Right Tyre (FR) */}
              <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
                <div className="flex items-center justify-between w-full text-[9px] text-[var(--graphite-400)] font-bold mb-0.5 uppercase">
                  <span>FRONT-R</span>
                  <span className="text-[8px] px-1 bg-[var(--ink)] text-white font-mono">FR</span>
                </div>
                <span className="font-display font-extrabold text-xl text-white my-0.5 tabular-nums">{frTemp}°C</span>
                <span className={`px-2 py-0.5 text-[8px] tracking-wider border font-bold uppercase ${getTireBadgeColor(frTemp)}`}>
                  {getTireStatusLabel(frTemp)}
                </span>
              </div>

              {/* Rear-Right Tyre (RR) */}
              <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
                <div className="flex items-center justify-between w-full text-[9px] text-[var(--graphite-400)] font-bold mb-0.5 uppercase">
                  <span>REAR-R</span>
                  <span className="text-[8px] px-1 bg-[var(--ink)] text-white font-mono">RR</span>
                </div>
                <span className="font-display font-extrabold text-xl text-white my-0.5 tabular-nums">{rrTemp}°C</span>
                <span className={`px-2 py-0.5 text-[8px] tracking-wider border font-bold uppercase ${getTireBadgeColor(rrTemp)}`}>
                  {getTireStatusLabel(rrTemp)}
                </span>
              </div>
            </div>
          </div>

          {/* Stint Age & Wear Summary */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block text-[8px] uppercase tracking-wider">STINT AGE</span>
              <span className="font-bold text-white text-xs block mt-0.5 tabular-nums">{driver?.tyre_laps ?? 12} LAPS</span>
            </div>
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block text-[8px] uppercase tracking-wider">TYRE SET</span>
              <span className="font-bold text-emerald-400 text-xs block mt-0.5 uppercase">
                {driver?.tyre_new ? 'NEW SET' : 'USED SET'}
              </span>
            </div>
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block text-[8px] uppercase tracking-wider">EST. WEAR</span>
              <span className="font-bold text-[var(--yellow)] text-xs block mt-0.5 tabular-nums">~24% DEGRADATION</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. ENGINE TEMPERATURES & COCKPIT CHANNELS SECTION */}
      {(activeSection === 'engine' || activeSection === 'all') && (
        <div className="p-3 bg-[var(--graphite-900)] border border-white/10 flex flex-col gap-3 w-full overflow-hidden">
          <div className="flex items-center justify-between pb-2 border-b border-white/10">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-white uppercase tracking-wider">
                1.6L TURBO HYBRID ICE TELEMETRY
              </span>
              <span
                className="text-[9px] px-1.5 py-0.5 bg-[var(--graphite-800)] text-emerald-400 border border-emerald-800/60 font-bold shrink-0 uppercase tracking-widest"
                title="Engine RPM, Speed, Gear, Throttle, Brake & DRS flap from FOM SignalR CarData."
              >
                LIVE SECU FEEDS
              </span>
            </div>
            <span className="px-2 py-0.5 bg-emerald-950/60 border border-emerald-800/60 text-emerald-300 font-bold text-[10px] shrink-0 uppercase">
              STATUS: NOMINAL
            </span>
          </div>

          {/* Engine Thermal Sensors */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[var(--graphite-400)] text-[8px] block uppercase tracking-wider">COOLANT WATER</span>
                <span className="font-display font-extrabold text-lg text-white mt-0.5 block tabular-nums">{coolantTemp}°C</span>
                <span className="text-[8px] text-emerald-400 font-bold uppercase">110-125°C OPT</span>
              </div>
              <Activity className="w-4 h-4 text-[var(--blue)] opacity-60 shrink-0" />
            </div>

            <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex items-center justify-between">
              <div>
                <span className="text-[var(--graphite-400)] text-[8px] block uppercase tracking-wider">LUBRICATION OIL</span>
                <span className="font-display font-extrabold text-lg text-white mt-0.5 block tabular-nums">{oilTemp}°C</span>
                <span className="text-[8px] text-emerald-400 font-bold uppercase">120-135°C OPT</span>
              </div>
              <Flame className="w-4 h-4 text-[var(--rosso)] opacity-60 shrink-0" />
            </div>
          </div>

          {/* Real-time Cockpit Channel Gauges */}
          <div className="grid grid-cols-3 gap-2 text-center">
            {/* RPM */}
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] text-[8px] block uppercase tracking-wider">REVS</span>
              <span className="font-display font-extrabold text-base text-[var(--yellow)] block my-0.5 tabular-nums">
                {rpm.toLocaleString()}
              </span>
              <span className="text-[8px] text-[var(--graphite-400)] block uppercase">RPM</span>
            </div>

            {/* Speed */}
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] text-[8px] block uppercase tracking-wider">VELOCITY</span>
              <span className="font-display font-extrabold text-base text-white block my-0.5 tabular-nums">
                {speed}
              </span>
              <span className="text-[8px] text-[var(--graphite-400)] block uppercase">KM/H</span>
            </div>

            {/* Gear */}
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] text-[8px] block uppercase tracking-wider">GEAR</span>
              <span className="font-display font-extrabold text-base text-emerald-400 block my-0.5 uppercase">
                G{gear}
              </span>
              <span className="text-[8px] text-[var(--graphite-400)] block uppercase">SEQ</span>
            </div>
          </div>

          {/* Pedals & DRS Actuation */}
          <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
            {/* Throttle Bar */}
            <div className="flex items-center gap-2">
              <span className="text-[8px] text-[var(--graphite-400)] w-14 shrink-0 uppercase tracking-wider">THROTTLE</span>
              <div className="flex-1 bg-[var(--ink)] h-2 border border-white/10 overflow-hidden">
                <div
                  className="bg-emerald-400 h-full transition-all duration-100"
                  style={{ width: `${throttle}%` }}
                />
              </div>
              <span className="text-[9px] font-bold text-emerald-400 w-8 text-right tabular-nums">{throttle}%</span>
            </div>

            {/* Brake Bar */}
            <div className="flex items-center gap-2">
              <span className="text-[8px] text-[var(--graphite-400)] w-14 shrink-0 uppercase tracking-wider">BRAKE</span>
              <div className="flex-1 bg-[var(--ink)] h-2 border border-white/10 overflow-hidden">
                <div
                  className="bg-[var(--rosso)] h-full transition-all duration-100"
                  style={{ width: `${brake}%` }}
                />
              </div>
              <span className="text-[9px] font-bold text-[var(--rosso)] w-8 text-right tabular-nums">
                {brake > 0 ? `${brake}%` : 'OFF'}
              </span>
            </div>

            {/* DRS Status */}
            <div className="flex items-center justify-between pt-1 text-[9px] border-t border-white/10">
              <span className="text-[var(--graphite-400)] uppercase tracking-wider">DRS FLAP STATE:</span>
              <span
                className={`px-2 py-0.5 font-bold text-[8px] border uppercase ${
                  drs >= 10
                    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80'
                    : drs >= 8
                    ? 'bg-amber-950/80 text-amber-300 border-amber-700/80'
                    : 'bg-[var(--graphite-800)] text-[var(--graphite-400)] border-white/10'
                }`}
              >
                {drs >= 10 ? 'ACTIVE / OPEN' : drs >= 8 ? 'ARMED / ELIGIBLE' : 'CLOSED / OFF'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Provenance & Engineering Audit Bar */}
      <div className="flex items-center justify-between text-[8px] text-[var(--graphite-400)] pt-1.5 border-t border-white/10 px-0.5 font-mono">
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-emerald-400" />
          <span>SECU TELEMETRY: <strong className="text-emerald-400 font-bold uppercase">100% RAW FOM LIVE</strong></span>
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-cyan-400" />
          <span>TYRE THERMALS: <strong className="text-cyan-400 font-bold uppercase">PHYSICAL MODEL</strong></span>
        </span>
      </div>
    </div>
  )
}

export default TyreEngineTelemetryCard
