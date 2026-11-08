import React, { useState, useEffect, useRef } from 'react'
import {
  Volume2,
  VolumeX,
  Search,
  Menu,
  X,
  Radio,
} from 'lucide-react'

interface NavbarProps {
  currentRoute: string
  onNavigate: (route: string) => void
  isMuted: boolean
  onToggleSound: () => void
  onOpenSearch: () => void
}

interface NavLinkItem {
  id: string
  label: string
}

const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  { id: 'pitwall', label: 'COMMAND' },
  { id: 'live-race', label: 'LIVE STREAM' },
  { id: 'live-telemetry', label: 'TELEMETRY' },
  { id: 'compare', label: 'COMPARE' },
  { id: 'standings', label: 'STANDINGS' },
  { id: 'results', label: 'RESULTS' },
  { id: 'calendar', label: 'CALENDAR' },
  { id: 'drivers', label: 'DRIVERS' },
  { id: 'teams', label: 'CONSTRUCTORS' },
  { id: 'circuits', label: 'CIRCUITS' },
  { id: 'news', label: 'NEWS' },
  { id: 'ferrari-hub', label: 'FERRARI HUB' },
  { id: 'admin', label: 'ADMIN' },
]

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  isMuted,
  onToggleSound,
  onOpenSearch,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const mobileMenuRef = useRef<HTMLDivElement>(null)

  // Map 'home' route alias to 'pitwall'
  const activeRoute = currentRoute === 'home' ? 'pitwall' : currentRoute

  // Close mobile menu on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [mobileMenuOpen])

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileMenuOpen])

  const handleNav = (route: string) => {
    onNavigate(route)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      {/* 56px Official Motorsport Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-black border-b border-white/[0.08] select-none">
        <div className="max-w-[1440px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
          
          {/* Left: Brand Crest & Wordmark */}
          <div
            onClick={() => handleNav('pitwall')}
            className="flex items-center gap-3 cursor-pointer shrink-0 py-1 focus-visible:outline-none"
            role="button"
            tabIndex={0}
            aria-label="F1 Pit Wall Command Center Homepage"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') handleNav('pitwall')
            }}
          >
            {/* SF Shield Emblem */}
            <div className="w-6 h-7.5 bg-[#FED500] border border-black flex items-center justify-center font-display font-black text-black text-xs leading-none shrink-0">
              SF
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-sm text-white uppercase tracking-wider leading-none">
                SCUDERIA FERRARI
              </span>
              <span className="font-mono text-[9px] text-graphite-400 uppercase tracking-widest leading-none mt-0.5">
                PIT WALL OPERATIONS
              </span>
            </div>
          </div>

          {/* Center: Desktop Navigation Links with 2px Red Active Underline */}
          <nav
            className="hidden xl:flex items-center gap-1 h-full overflow-x-auto no-scrollbar font-display text-xs font-bold tracking-wider"
            aria-label="Main Navigation"
          >
            {PRIMARY_NAV_LINKS.map((link) => {
              const isActive = activeRoute === link.id
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`relative h-full px-2.5 flex items-center justify-center transition-colors uppercase whitespace-nowrap focus-visible:outline-none ${
                    isActive
                      ? 'text-white'
                      : 'text-graphite-400 hover:text-white'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span>{link.label}</span>
                  {/* Crisp 2px Rosso Underline on Active Route */}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-rosso" />
                  )}
                </button>
              )
            })}
          </nav>

          {/* Right: Command Actions (Search, Audio, Live Indicator, Mobile Toggle) */}
          <div className="flex items-center gap-2.5 shrink-0 font-mono text-xs">
            {/* Live Telemetry Pulse Indicator */}
            <div
              className="flex items-center gap-2 px-2 py-1 border border-white/[0.08] bg-graphite-900"
              title="Official FOM Live Timing Connection Active"
            >
              <span className="w-2 h-2 bg-rosso animate-pulse" />
              <span className="hidden sm:inline text-[10px] text-graphite-300 font-bold uppercase tracking-wider tabular-nums">
                LIVE FOM
              </span>
            </div>

            {/* Global Search Trigger (Ctrl + K) */}
            <button
              onClick={onOpenSearch}
              className="h-8 px-2.5 flex items-center gap-2 border border-white/[0.08] bg-graphite-900 text-graphite-300 hover:text-white hover:border-white/[0.16] transition-colors"
              aria-label="Search drivers, teams, circuits, and telemetry (Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden md:inline text-[10px] text-graphite-400">
                <kbd className="font-mono">^K</kbd>
              </span>
            </button>

            {/* Audio Comms Mute/Unmute */}
            <button
              onClick={onToggleSound}
              className={`h-8 w-8 flex items-center justify-center border transition-colors ${
                isMuted
                  ? 'border-white/[0.08] bg-graphite-900 text-graphite-400 hover:text-white'
                  : 'border-rosso bg-rosso text-white'
              }`}
              aria-label={isMuted ? 'Unmute pit wall telemetry audio' : 'Mute pit wall audio'}
              title={isMuted ? 'Telemetry Comms Muted' : 'Telemetry Comms Live'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>

            {/* Mobile / Tablet Menu Button (Visible < 1280px) */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="xl:hidden h-8 w-8 flex items-center justify-center border border-white/[0.08] bg-graphite-900 text-graphite-300 hover:text-white focus-visible:outline-none"
              aria-label="Open mobile navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* Full-Screen Pure Black Mobile Navigation Overlay */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Menu"
          className="fixed inset-0 z-[100] bg-black flex flex-col justify-between p-6 sm:p-10 animate-in fade-in duration-200"
        >
          {/* Top Bar inside modal: Brand + Close button */}
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-6 h-7.5 bg-[#FED500] border border-black flex items-center justify-center font-display font-black text-black text-xs leading-none">
                SF
              </div>
              <span className="font-display font-bold text-base text-white uppercase tracking-wider">
                PIT WALL NAVIGATION
              </span>
            </div>

            <button
              onClick={() => setMobileMenuOpen(false)}
              className="h-10 w-10 flex items-center justify-center border border-white/[0.16] bg-graphite-900 text-white hover:border-rosso transition-colors"
              aria-label="Close navigation menu"
              autoFocus
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Staggered Navigation List */}
          <nav className="flex-1 my-6 overflow-y-auto flex flex-col justify-center divide-y divide-white/[0.05]">
            {PRIMARY_NAV_LINKS.map((link, idx) => {
              const isActive = activeRoute === link.id
              return (
                <button
                  key={link.id}
                  onClick={() => handleNav(link.id)}
                  className={`w-full py-3 text-left font-display font-bold text-2xl sm:text-3xl uppercase tracking-tight flex items-center justify-between transition-colors ${
                    isActive
                      ? 'text-rosso pl-3 border-l-2 border-rosso'
                      : 'text-graphite-300 hover:text-white'
                  }`}
                  style={{ animationDelay: `${idx * 20}ms` }}
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-xs text-graphite-600 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </button>
              )
            })}
          </nav>

          {/* Mobile Footer Status & Dismiss */}
          <div className="border-t border-white/[0.08] pt-4 flex items-center justify-between font-mono text-xs text-graphite-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-rosso animate-pulse" />
              <span>SIGNALR DAEMON :3001</span>
            </div>
            <span>PRESS ESC TO CLOSE</span>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
