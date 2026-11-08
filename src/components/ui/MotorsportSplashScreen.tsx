import React, { useState, useEffect } from 'react'
import { Activity, CheckCircle2, ChevronRight } from 'lucide-react'

interface MotorsportSplashScreenProps {
  onComplete: () => void
}

interface BootStep {
  label: string
  code: string
  detail: string
}

const BOOT_STEPS: BootStep[] = [
  {
    code: 'BUS_INIT',
    label: 'SECU HARNESS & CORE ARCHITECTURE INITIALIZED',
    detail: 'Telemetry buffers, data provenance protocols and clock sync online.',
  },
  {
    code: 'SIGNALR_SYNC',
    label: 'FOM SIGNALR LIVE TIMING DAEMON SYNCHRONIZED',
    detail: 'Connecting to livetiming.formula1.com/signalrcore on port 3001.',
  },
  {
    code: 'RADAR_CALIBRATE',
    label: 'AUTÓDROMO JOSÉ CARLOS PACE 2D GPS SPLINE CALIBRATED',
    detail: 'S1, S2, S3 coordinates & speed trap intermediate telemetry mapped.',
  },
  {
    code: 'POWERTRAIN_ENGAGE',
    label: 'PIRELLI 4-WHEEL THERMAL & 1.6L TURBO ICE ENGINE ENGAGED',
    detail: 'Brembo carbon-carbon brake and powertrain heat dissipation calibrated.',
  },
  {
    code: 'COCKPIT_READY',
    label: 'CORSE CLIENTI RACE OPERATIONS COMMAND CENTER ENGAGED',
    detail: 'All telemetry workstations, audio radio streams, and live video ready.',
  },
]

export const MotorsportSplashScreen: React.FC<MotorsportSplashScreenProps> = ({ onComplete }) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0)
  const [progress, setProgress] = useState<number>(10)
  const [isFinishing, setIsFinishing] = useState<boolean>(false)

  // Step-by-step diagnostic sequence
  useEffect(() => {
    const stepDuration = 450
    const interval = setInterval(() => {
      setCurrentStepIndex((prev) => {
        const next = prev + 1
        if (next < BOOT_STEPS.length) {
          setProgress(Math.round(((next + 1) / BOOT_STEPS.length) * 100))
          return next
        } else {
          clearInterval(interval)
          setProgress(100)
          setIsFinishing(true)
          setTimeout(() => {
            onComplete()
          }, 350)
          return prev
        }
      })
    }, stepDuration)

    return () => clearInterval(interval)
  }, [onComplete])

  // Allow instant skip with keyboard (Space / Enter / Escape)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        onComplete()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onComplete])

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-[var(--black)] text-white flex flex-col justify-between p-6 sm:p-12 font-mono select-none transition-opacity duration-300 ${
        isFinishing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Top Header Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[var(--rosso)] flex items-center justify-center font-display font-extrabold text-white text-sm">
            SF
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-[var(--rosso)]" />
              <span className="text-[10px] text-[var(--rosso)] font-bold uppercase tracking-widest">
                SCUDERIA FERRARI // CORSE CLIENTI
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-display font-extrabold text-white tracking-wider uppercase">
              F1 PIT WALL TELEMETRY COCKPIT
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[var(--graphite-900)] border border-white/10">
            <span className="text-[var(--graphite-400)] text-[10px] uppercase">BUILD:</span>
            <span className="text-white font-mono text-[10px] tabular-nums">2026.11.ENGINEERING</span>
          </div>

          <button
            onClick={onComplete}
            className="px-3 py-1 bg-[var(--graphite-800)] hover:bg-[var(--rosso)] border border-white/10 text-[var(--graphite-300)] hover:text-white transition-colors text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
          >
            <span>SKIP BOOT</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Center Console / Diagnostic Boot Readout */}
      <div className="relative z-10 max-w-3xl mx-auto w-full my-auto py-8">
        <div className="flex items-center gap-2 mb-2 font-mono text-xs text-[var(--graphite-300)] font-bold tracking-widest uppercase">
          <Activity className="w-4 h-4 text-[var(--rosso)]" />
          <span>DIAGNOSTIC BOOT SEQUENCE // STEP {currentStepIndex + 1} OF {BOOT_STEPS.length}</span>
        </div>

        <div className="text-2xl sm:text-3xl font-display font-extrabold text-white uppercase tracking-tight mb-6">
          {BOOT_STEPS[currentStepIndex]?.label || 'RACE TELEMETRY READY'}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-[var(--graphite-900)] border border-white/10 p-0.5 mb-3">
          <div
            className="h-2 bg-[var(--rosso)] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-[var(--graphite-400)] mb-8">
          <span className="uppercase tracking-widest text-[10px]">
            {BOOT_STEPS[currentStepIndex]?.detail || 'All systems verified.'}
          </span>
          <span className="font-display font-bold text-white text-base tabular-nums">
            {progress}%
          </span>
        </div>

        {/* Diagnostic Check Item List */}
        <div className="bg-[var(--graphite-900)] border border-white/10 p-4 flex flex-col gap-2">
          <div className="text-[10px] text-[var(--graphite-400)] uppercase tracking-wider pb-2 border-b border-white/10 flex justify-between">
            <span>SUBSYSTEM DIAGNOSTICS LOG</span>
            <span className="text-emerald-400 font-bold">STATUS: OK</span>
          </div>

          {BOOT_STEPS.map((step, idx) => {
            const isDone = idx < currentStepIndex
            const isCurrent = idx === currentStepIndex

            return (
              <div
                key={step.code}
                className={`flex items-center justify-between text-xs py-1 px-2 border transition-colors ${
                  isDone
                    ? 'border-white/10 bg-[var(--graphite-800)] text-[var(--graphite-200)]'
                    : isCurrent
                    ? 'border-[var(--rosso)] bg-[var(--rosso)]/10 text-white font-bold'
                    : 'border-transparent text-[var(--graphite-400)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[var(--graphite-400)] tabular-nums">
                    [{String(idx + 1).padStart(2, '0')}]
                  </span>
                  <span className="text-[11px] uppercase tracking-wider">{step.code}</span>
                  <span className="text-[11px] text-[var(--graphite-400)] hidden sm:inline">// {step.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {isDone ? (
                    <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                      <span>INITIALIZED</span>
                    </span>
                  ) : isCurrent ? (
                    <span className="text-[10px] font-bold text-[var(--yellow)] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 bg-[var(--yellow)] animate-ping" />
                      <span>CHECKING...</span>
                    </span>
                  ) : (
                    <span className="text-[10px] text-[var(--graphite-400)]">STANDBY</span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Bottom Footer Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4 text-[10px] text-[var(--graphite-400)]">
        <div className="flex items-center gap-3">
          <span className="text-white font-bold uppercase">CORSE CLIENTI PROTOCOL</span>
          <span>//</span>
          <span>AUTONOMOUS TELEMETRY PIPELINE</span>
        </div>

        <div className="flex items-center gap-2">
          <span>PRESS</span>
          <kbd className="px-1.5 py-0.5 bg-[var(--graphite-800)] text-white border border-white/10 font-mono">
            SPACE
          </kbd>
          <span>OR</span>
          <kbd className="px-1.5 py-0.5 bg-[var(--graphite-800)] text-white border border-white/10 font-mono">
            ENTER
          </kbd>
          <span>TO SKIP</span>
        </div>
      </div>
    </div>
  )
}
