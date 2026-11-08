import React, { useState } from 'react'
import { FerrariAudioEngine } from '../audio/WebAudioEngine'
import {
  Flag,
  Radio,
  Tv,
  Calendar,
  Sliders,
  Volume2,
  ChevronRight,
  Flame,
  Zap,
  Shield,
} from 'lucide-react'

interface FerrariNotFoundViewProps {
  onNavigate: (route: string) => void
  audioEngine?: FerrariAudioEngine
}

export const FerrariNotFoundView: React.FC<FerrariNotFoundViewProps> = ({
  onNavigate,
  audioEngine,
}) => {
  const [isEscaping, setIsEscaping] = useState(false)
  const [escapeProgress, setEscapeProgress] = useState(0)
  const [radioTransmitting, setRadioTransmitting] = useState(false)

  // Play Ferrari Pit Wall Radio Audio
  const handlePlayRadio = () => {
    setRadioTransmitting(true)
    if (audioEngine) {
      audioEngine.playRadioBeep()
      audioEngine.playPitRadio(
        'We are checking... Charles, Lewis, stay calm. The page has run wide into the gravel trap. Box now, box for fresh softs!'
      )
    }
    setTimeout(() => setRadioTransmitting(false), 5500)
  }

  // Interactive Easter Egg: Clutch Dump Rock Out of Gravel
  const handleGravelRecovery = () => {
    setIsEscaping(true)
    if (audioEngine) {
      audioEngine.playPaddleShiftSound('down')
      audioEngine.playTurboFlutter()
      audioEngine.playExhaustPop()
      audioEngine.setRpm(8500)
    }

    let progress = 0
    const interval = setInterval(() => {
      progress += 20
      setEscapeProgress(progress)
      if (progress >= 100) {
        clearInterval(interval)
        if (audioEngine) {
          audioEngine.playPaddleShiftSound('up')
          audioEngine.playOvertakeBoost()
        }
        setTimeout(() => {
          onNavigate('home')
        }, 400)
      }
    }, 250)
  }

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white pt-20 pb-20 px-4 sm:px-6 lg:px-8 flex flex-col justify-center items-center relative font-mono select-none">
      {/* Italian Tricolore Top Hairline Accent */}
      <div className="absolute top-0 left-0 right-0 h-[2px] flex z-30">
        <div className="w-1/3 bg-[#009246]" />
        <div className="w-1/3 bg-[#FFFFFF]" />
        <div className="w-1/3 bg-[var(--rosso)]" />
      </div>

      <div className="max-w-4xl w-full mx-auto relative z-10 flex flex-col items-center text-center">
        {/* FIA Double Waved Yellow Alert Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-950/60 border border-amber-500/60 text-amber-300 font-bold text-xs uppercase tracking-wider mb-6">
          <Flag className="w-3.5 h-3.5 text-[var(--yellow)] fill-current" />
          <span>FIA CODE: DOUBLE WAVED YELLOW // CAR IN THE GRAVEL TRAP</span>
          <Flag className="w-3.5 h-3.5 text-[var(--yellow)] fill-current" />
        </div>

        {/* Big Stylized 404 Display */}
        <div className="relative mb-2 select-none">
          <span className="font-display font-extrabold text-8xl sm:text-9xl md:text-[11rem] tracking-tight text-white leading-none">
            404
          </span>
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="font-display font-bold text-xl sm:text-2xl uppercase tracking-widest text-[var(--rosso)] bg-[var(--black)]/90 px-3 py-1 border border-[var(--rosso)]">
              OFF-TRACK EXCURSION
            </span>
          </div>
        </div>

        {/* Main Headline & Lore */}
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-tight text-white mt-2 mb-3">
          MISSING APEX // <span className="text-[var(--rosso)]">URL OUT OF BOUNDS</span>
        </h1>

        <p className="text-sm sm:text-base text-[var(--graphite-300)] max-w-xl mb-8 leading-relaxed font-sans">
          Scuderia Ferrari Mission Control reports telemetry loss. The requested page has run wide at Variante Ascari and is beached in the gravel trap outside track limits.
        </p>

        {/* Scuderia Team Radio Transmission Box */}
        <div className="w-full max-w-2xl bg-[var(--graphite-900)] border border-white/10 p-5 mb-8 text-left relative">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[var(--rosso)] animate-pulse" />
              <Radio className="w-4 h-4 text-[var(--rosso)]" />
              <span className="font-bold text-xs uppercase text-white tracking-wider">
                MARANELLO PIT WALL TEAM RADIO // CHANNEL 16
              </span>
            </div>
            <button
              onClick={handlePlayRadio}
              className={`px-3 py-1 text-xs font-mono font-bold transition flex items-center gap-1.5 border ${
                radioTransmitting
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'bg-[var(--graphite-800)] text-[var(--graphite-300)] hover:text-white border-white/10'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-[var(--yellow)]" />
              <span>{radioTransmitting ? 'TRANSMITTING...' : 'PLAY RADIO AUDIO'}</span>
            </button>
          </div>

          <div className="text-xs sm:text-sm text-[var(--graphite-200)] space-y-2">
            <p className="font-sans italic">
              <strong className="text-[var(--rosso)] font-mono not-italic font-bold">RACE ENGINEER:</strong>{' '}
              "Charles, Lewis... we are checking. We see zero downforce on this endpoint. The page does not exist on the telemetry server. Plan B: abort lap and box immediately."
            </p>
          </div>

          {/* Telemetry Diagnostics Mini HUD */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-4 pt-3 border-t border-white/10 text-[10px]">
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block uppercase">CAR STATUS</span>
              <span className="text-red-400 font-bold block mt-0.5">BEACHED IN GRAVEL</span>
            </div>
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block uppercase">VELOCITY</span>
              <span className="text-white font-bold block mt-0.5 tabular-nums">0.0 KM/H</span>
            </div>
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block uppercase">DELTA TO LEADER</span>
              <span className="text-[var(--yellow)] font-bold block mt-0.5 tabular-nums">+99.999s</span>
            </div>
            <div className="p-2 bg-[var(--graphite-800)] border border-white/10">
              <span className="text-[var(--graphite-400)] block uppercase">STRATEGY CALL</span>
              <span className="text-emerald-400 font-bold block mt-0.5">RETURN TO PADDOCK</span>
            </div>
          </div>
        </div>

        {/* Interactive Gravel Recovery Button */}
        <div className="mb-8 w-full max-w-md">
          {isEscaping ? (
            <div className="p-4 bg-[var(--graphite-900)] border border-[var(--rosso)] text-center space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-white">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-[var(--rosso)]" />
                  <span>DUMPING CLUTCH // 8,500 RPM TIRE SPIN...</span>
                </span>
                <span className="tabular-nums">{escapeProgress}%</span>
              </div>
              <div className="w-full bg-[var(--black)] h-1.5 overflow-hidden border border-white/10">
                <div
                  className="bg-[var(--rosso)] h-full transition-all duration-200"
                  style={{ width: `${escapeProgress}%` }}
                />
              </div>
              <span className="text-[10px] text-[var(--graphite-400)] block">RECOVERING TRACTION TOWARDS PADDOCK...</span>
            </div>
          ) : (
            <button
              onClick={handleGravelRecovery}
              className="w-full py-3 px-5 bg-[var(--rosso)] hover:bg-[var(--rosso-bright)] text-white font-mono font-bold text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2"
            >
              <Zap className="w-4 h-4 text-white" />
              <span>DUMP CLUTCH & RECOVER TO PADDOCK (INTERACTIVE)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Emergency Pit Wall Navigation Hub */}
        <div className="w-full max-w-3xl">
          <span className="text-[var(--graphite-400)] text-xs uppercase tracking-widest block mb-3 font-bold">
            SCUDERIA FERRARI EMERGENCY RE-ENTRY CHANNELS
          </span>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              onClick={() => onNavigate('home')}
              className="p-3 bg-[var(--graphite-900)] hover:bg-[var(--graphite-800)] border border-white/10 hover:border-white/20 text-left transition flex flex-col justify-between"
            >
              <Shield className="w-4 h-4 text-[var(--rosso)] mb-2" />
              <div>
                <span className="font-bold text-xs text-white block">PADDOCK HOME</span>
                <span className="text-[9px] text-[var(--graphite-400)] block mt-0.5">Atelier & Heritage</span>
              </div>
            </button>

            <button
              onClick={() => onNavigate('pitwall')}
              className="p-3 bg-[var(--graphite-900)] hover:bg-[var(--graphite-800)] border border-white/10 hover:border-white/20 text-left transition flex flex-col justify-between"
            >
              <Sliders className="w-4 h-4 text-[var(--yellow)] mb-2" />
              <div>
                <span className="font-bold text-xs text-white block">PIT WALL COCKPIT</span>
                <span className="text-[9px] text-[var(--graphite-400)] block mt-0.5">Engineering Station</span>
              </div>
            </button>

            <button
              onClick={() => onNavigate('live-race')}
              className="p-3 bg-[var(--graphite-900)] hover:bg-[var(--graphite-800)] border border-white/10 hover:border-white/20 text-left transition flex flex-col justify-between"
            >
              <Tv className="w-4 h-4 text-[var(--blue)] mb-2" />
              <div>
                <span className="font-bold text-xs text-white block">LIVE RACE STREAM</span>
                <span className="text-[9px] text-[var(--graphite-400)] block mt-0.5">Broadcast & Timing</span>
              </div>
            </button>

            <button
              onClick={() => onNavigate('calendar')}
              className="p-3 bg-[var(--graphite-900)] hover:bg-[var(--graphite-800)] border border-white/10 hover:border-white/20 text-left transition flex flex-col justify-between"
            >
              <Calendar className="w-4 h-4 text-emerald-400 mb-2" />
              <div>
                <span className="font-bold text-xs text-white block">RACE CALENDAR</span>
                <span className="text-[9px] text-[var(--graphite-400)] block mt-0.5">Season Schedule</span>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-4 text-xs text-[var(--graphite-400)]">
            <span>Also explore:</span>
            <button
              onClick={() => onNavigate('standings')}
              className="hover:text-white underline transition"
            >
              Driver Standings
            </button>
            <span>·</span>
            <button
              onClick={() => onNavigate('results')}
              className="hover:text-white underline transition"
            >
              Race Results
            </button>
            <span>·</span>
            <button
              onClick={() => onNavigate('ferrari-hub')}
              className="hover:text-white underline transition"
            >
              Ferrari Hub
            </button>
            <span>·</span>
            <button
              onClick={() => onNavigate('technical')}
              className="hover:text-white underline transition"
            >
              Technical Specs
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FerrariNotFoundView
