import React from 'react'
import { ArrowUp, MapPin } from 'lucide-react'

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="w-full bg-ink border-t border-white/[0.08] mt-auto font-mono text-xs text-graphite-400 select-none">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Left: Brand Identity (5 cols) */}
          <div className="md:col-span-5 flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <div className="w-5 h-6 bg-[#FED500] border border-black flex items-center justify-center font-display font-black text-black text-[11px]">
                SF
              </div>
              <span className="font-display font-bold text-sm text-white uppercase tracking-wider">
                SCUDERIA FERRARI PIT WALL
              </span>
            </div>
            <p className="font-sans text-xs text-graphite-400 leading-relaxed max-w-md">
              Official Corse Clienti telemetry workstation and timing system. Real-time data ingested via FOM SignalR Core and official FIA archives.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-graphite-400">
              <MapPin className="w-3 h-3 text-rosso shrink-0" />
              <span>VIA ABETONE INFERIORE 4, MARANELLO (MO) // 44.5323° N, 10.8640° E</span>
            </div>
          </div>

          {/* Center: System Telemetry Links (4 cols) */}
          <div className="md:col-span-4 grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex flex-col gap-1.5">
              <span className="text-white font-bold uppercase tracking-wider mb-1">OPERATIONS</span>
              <a href="#pitwall" className="hover:text-white transition-colors">01 // COMMAND</a>
              <a href="#live-race" className="hover:text-white transition-colors">02 // STREAM</a>
              <a href="#live-telemetry" className="hover:text-white transition-colors">03 // TELEMETRY</a>
              <a href="#compare" className="hover:text-white transition-colors">04 // COMPARE</a>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-white font-bold uppercase tracking-wider mb-1">ARCHIVES</span>
              <a href="#standings" className="hover:text-white transition-colors">05 // STANDINGS</a>
              <a href="#calendar" className="hover:text-white transition-colors">06 // CALENDAR</a>
              <a href="#results" className="hover:text-white transition-colors">07 // RESULTS</a>
              <a href="#circuits" className="hover:text-white transition-colors">08 // CIRCUITS</a>
            </div>
          </div>

          {/* Right: Technical Controls & Back to Top (3 cols) */}
          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-4">
            <button
              onClick={scrollToTop}
              className="h-8 px-3 border border-white/[0.08] bg-graphite-900 hover:border-white/[0.24] text-white text-[11px] font-mono transition-colors flex items-center gap-2 uppercase"
              aria-label="Scroll to top of page"
            >
              <span>TOP OF DESK</span>
              <ArrowUp className="w-3 h-3 text-rosso" />
            </button>
            <div className="text-[10px] text-graphite-400 text-left md:text-right">
              <span className="block">CORSE CLIENTI ENGINE V2.0</span>
              <span className="block text-graphite-400">AUTHENTIC TELEMETRY PROVENANCE</span>
            </div>
          </div>

        </div>

        {/* Bottom Hairline Metadata */}
        <div className="mt-8 pt-4 border-t border-white/[0.05] flex flex-col sm:flex-row items-center justify-between text-[11px] text-graphite-400 gap-2">
          <span>FIA FORMULA ONE WORLD CHAMPIONSHIP DATA FEED</span>
          <span className="tabular-nums">PORT 3001 // WEBSOCKET SIGNALR CORE</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer
