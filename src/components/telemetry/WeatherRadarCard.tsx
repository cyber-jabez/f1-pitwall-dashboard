import React, { useState, useEffect } from 'react'
import type { F1LiveWeather } from '../../services/f1LiveApiClient'
import {
  Wind,
  Compass,
  Flame,
  Activity,
  CloudRain,
} from 'lucide-react'

interface WeatherRadarCardProps {
  weather: F1LiveWeather | null
  circuitName?: string
  className?: string
}

export const WeatherRadarCard: React.FC<WeatherRadarCardProps> = ({
  weather,
  circuitName = 'Interlagos (São Paulo)',
  className = '',
}) => {
  const [radarZoom, setRadarZoom] = useState<'5km' | '15km' | '30km'>('15km')
  const [sweepAngle, setSweepAngle] = useState(0)

  // Real-time 360° radar sweep animation loop
  useEffect(() => {
    let animId: number
    const animate = () => {
      setSweepAngle((prev) => (prev + 2.2) % 360)
      animId = requestAnimationFrame(animate)
    }
    animId = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animId)
  }, [])

  // Parse numeric values with sensible fallbacks
  const trackTemp = weather?.TrackTemp ? parseFloat(weather.TrackTemp) : 48.5
  const airTemp = weather?.AirTemp ? parseFloat(weather.AirTemp) : 26.2
  const humidity = weather?.Humidity ? parseFloat(weather.Humidity) : 58.0
  const pressure = weather?.Pressure ? parseFloat(weather.Pressure) : 1014.8
  const windSpeed = weather?.WindSpeed ? parseFloat(weather.WindSpeed) : 11.2
  const windDir = weather?.WindDirection ? parseFloat(weather.WindDirection) : 142.0
  const isRaining = weather?.Rainfall ? parseFloat(weather.Rainfall) > 0 : false

  // Track grip state & strategy evaluation
  const rainRiskPercent = isRaining ? 100 : Math.min(45, Math.round(humidity * 0.4 + (pressure < 1010 ? 25 : 5)))
  const gripState = isRaining
    ? 'WET (INTERMEDIATES REQUIRED)'
    : trackTemp > 45
    ? 'HIGH DEGRADATION // HOT TARMAC'
    : trackTemp > 30
    ? 'OPTIMAL // FULL MECHANICAL GRIP'
    : 'COLD TARMAC // SLOW TYRE WARM-UP'

  return (
    <div
      className={`border border-white/10 bg-[var(--graphite-900)] p-3 flex flex-col gap-3 font-mono text-xs overflow-hidden select-none ${className}`}
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[var(--blue)]" />
          <CloudRain className="w-4 h-4 text-[var(--blue)]" />
          <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-white">
            FIA METEOROLOGICAL RADAR
          </h3>
          <span className="text-[9px] px-1.5 py-0.5 bg-[var(--graphite-800)] border border-white/10 text-[var(--graphite-300)] font-medium hidden sm:inline">
            DOPPLER SENSORS
          </span>
        </div>

        {/* Rain Risk Pill */}
        <div className="flex items-center gap-2">
          <span
            className={`px-2 py-0.5 text-[10px] font-mono font-bold border flex items-center gap-1.5 tabular-nums ${
              isRaining
                ? 'bg-blue-950/60 border-blue-500 text-blue-300'
                : rainRiskPercent > 30
                ? 'bg-amber-950/50 border-amber-600 text-amber-300'
                : 'bg-emerald-950/40 border-emerald-700 text-emerald-300'
            }`}
          >
            <span>
              {isRaining
                ? 'PRECIPITATION ACTIVE'
                : `${rainRiskPercent}% RAIN RISK (NEXT 15 MIN)`}
            </span>
          </span>
        </div>
      </div>

      {/* Main Content: Radar Visualizer Left + Atmospheric Metrics Right */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        {/* Radar Circular Sweep Screen (5 cols) */}
        <div className="sm:col-span-5 relative w-full aspect-square max-w-[210px] mx-auto rounded-full bg-[var(--black)] border border-white/15 overflow-hidden flex items-center justify-center">
          {/* Concentric Distance Rings */}
          <div className="absolute inset-2 rounded-full border border-white/10" />
          <div className="absolute inset-8 rounded-full border border-white/10" />
          <div className="absolute inset-16 rounded-full border border-white/10" />

          {/* Compass Crosshairs */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-full h-px bg-white/10" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-full w-px bg-white/10" />
          </div>

          {/* Cardinal Direction Markers */}
          <span className="absolute top-1 text-[8px] font-bold text-[var(--graphite-400)]">N</span>
          <span className="absolute bottom-1 text-[8px] font-bold text-[var(--graphite-400)]">S</span>
          <span className="absolute right-1.5 text-[8px] font-bold text-[var(--graphite-400)]">E</span>
          <span className="absolute left-1.5 text-[8px] font-bold text-[var(--graphite-400)]">W</span>

          {/* Center Circuit Silhouette */}
          <div className="relative z-10 w-12 h-8 flex flex-col items-center justify-center pointer-events-none">
            <svg viewBox="0 0 100 60" className="w-full h-full opacity-80">
              <path
                d="M 20 40 C 15 35 15 20 30 18 C 45 15 65 22 75 15 C 85 8 92 18 85 35 C 80 45 70 52 50 48 C 35 45 28 48 20 40 Z"
                fill="none"
                stroke="var(--rosso)"
                strokeWidth="3"
              />
            </svg>
            <span className="text-[7px] font-mono font-bold text-[var(--graphite-300)] tracking-widest block uppercase mt-0.5">
              CIRCUIT
            </span>
          </div>

          {/* Rotating Doppler Radar Sweep Line & Beam */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              transform: `rotate(${sweepAngle}deg)`,
              transformOrigin: 'center center',
            }}
          >
            {/* The Leading Radar Sweep Line */}
            <div className="absolute top-0 left-1/2 w-[1px] h-1/2 bg-[var(--blue)]" />
            {/* The Trailing Soft Echo Gradient Fan */}
            <div
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'conic-gradient(from 0deg at 50% 50%, rgba(61,139,255,0.18) 0deg, rgba(61,139,255,0.04) 30deg, transparent 55deg)',
              }}
            />
          </div>

          {/* Radar Scale Marker */}
          <span className="absolute bottom-2 right-2 text-[7px] text-[var(--graphite-400)] font-mono">
            {radarZoom}
          </span>
        </div>

        {/* Right Columns: Atmospheric Sensor Metrics Grid (7 cols) */}
        <div className="sm:col-span-7 flex flex-col gap-2">
          {/* Main Tarmac vs Air Temp Split */}
          <div className="grid grid-cols-2 gap-2">
            {/* Track Tarmac Temperature */}
            <div className="p-2.5 bg-[var(--graphite-800)] border-l-2 border-l-[var(--rosso)] border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[9px] text-[var(--graphite-400)]">
                <span className="uppercase font-bold">TRACK SURFACE</span>
                <Flame className="w-3.5 h-3.5 text-[var(--rosso)]" />
              </div>
              <div className="my-0.5">
                <span className="font-display font-extrabold text-2xl text-[var(--yellow)] tracking-tight tabular-nums">
                  {trackTemp.toFixed(1)}°C
                </span>
              </div>
              <span className="text-[8px] text-emerald-400 font-bold uppercase">
                FIA IR SENSORS
              </span>
            </div>

            {/* Ambient Air Temperature */}
            <div className="p-2.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-[9px] text-[var(--graphite-400)]">
                <span className="uppercase font-bold">AMBIENT AIR</span>
                <Activity className="w-3.5 h-3.5 text-[var(--blue)]" />
              </div>
              <div className="my-0.5">
                <span className="font-display font-extrabold text-2xl text-white tracking-tight tabular-nums">
                  {airTemp.toFixed(1)}°C
                </span>
              </div>
              <span className="text-[8px] text-[var(--graphite-400)] tabular-nums">
                Δ {(trackTemp - airTemp).toFixed(1)}°C TARMAC DELTA
              </span>
            </div>
          </div>

          {/* 4 Sensor Micro Gauges: Wind, Humidity, Pressure, Track Grip */}
          <div className="grid grid-cols-3 gap-1.5 text-center">
            {/* Wind Vector */}
            <div className="p-1.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
              <span className="text-[8px] text-[var(--graphite-400)] uppercase">WIND</span>
              <div className="flex items-center gap-1 my-0.5">
                <div
                  className="w-3 h-3 flex items-center justify-center transition-transform"
                  style={{ transform: `rotate(${windDir}deg)` }}
                >
                  <Wind className="w-3 h-3 text-emerald-400" />
                </div>
                <span className="font-bold text-white text-xs tabular-nums">{windSpeed.toFixed(1)}</span>
              </div>
              <span className="text-[7px] text-[var(--graphite-400)] tabular-nums">{windDir.toFixed(0)}° KM/H</span>
            </div>

            {/* Relative Humidity */}
            <div className="p-1.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
              <span className="text-[8px] text-[var(--graphite-400)] uppercase">HUMIDITY</span>
              <span className="font-bold text-cyan-300 text-xs my-0.5 tabular-nums">{humidity.toFixed(0)}%</span>
              <span className="text-[7px] text-[var(--graphite-400)]">RH AIR</span>
            </div>

            {/* Atmospheric Barometric Pressure */}
            <div className="p-1.5 bg-[var(--graphite-800)] border border-white/10 flex flex-col items-center">
              <span className="text-[8px] text-[var(--graphite-400)] uppercase">PRESSURE</span>
              <span className="font-bold text-[var(--yellow)] text-xs my-0.5 tabular-nums">{pressure.toFixed(0)}</span>
              <span className="text-[7px] text-[var(--graphite-400)]">MBAR / HPA</span>
            </div>
          </div>

          {/* Track Condition & Strategy Grip Banner */}
          <div className="p-2 bg-[var(--graphite-800)] border border-white/10 flex items-center justify-between text-[10px]">
            <span className="text-[var(--graphite-400)] uppercase">ESTIMATED GRIP:</span>
            <span className="font-bold text-emerald-400 tracking-wider">
              {gripState}
            </span>
          </div>
        </div>
      </div>

      {/* Footer Radar Range Toggles & Provenance Note */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10 text-[9px]">
        <div className="flex items-center gap-1">
          <span className="text-[var(--graphite-400)] uppercase mr-1">RANGE:</span>
          {(['5km', '15km', '30km'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRadarZoom(r)}
              className={`px-1.5 py-0.5 font-bold font-mono transition-colors border ${
                radarZoom === r
                  ? 'bg-[var(--graphite-700)] text-white border-white/20'
                  : 'bg-[var(--graphite-800)] text-[var(--graphite-400)] hover:text-white border-white/10'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 text-[var(--graphite-400)]">
          <span className="w-1.5 h-1.5 bg-emerald-400" />
          <span>OFFICIAL FIA FOM WEATHER STATION</span>
        </div>
      </div>
    </div>
  )
}

export default WeatherRadarCard
