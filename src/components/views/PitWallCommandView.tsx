import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  f1LiveApiClient,
  type F1LiveDriverTiming,
  type F1LiveWeather,
  type F1LiveStatus,
  type F1LiveClock,
  type F1LiveTeamRadioMessage,
  type F1LiveNextSession,
} from '../../services/f1LiveApiClient'
import {
  SNAPSHOT_TIMING_DRIVERS,
  SNAPSHOT_WEATHER,
  SNAPSHOT_STATUS,
  SNAPSHOT_NEXT_SESSION,
  SNAPSHOT_RACE_CONTROL,
} from '../../data/liveTelemetrySnapshot'
import {
  streamingProviderService,
  type StreamProvider,
} from '../../services/streamingProviderService'
import { createProvenance } from '../../services/dataProvenance'
import { LiveRaceVideoPlayer } from '../video/LiveRaceVideoPlayer'
import { TyreEngineTelemetryCard } from '../telemetry/TyreEngineTelemetryCard'
import { MicroSectorsMatrix } from '../telemetry/MicroSectorsMatrix'
import { TelemetryDelayController } from '../telemetry/TelemetryDelayController'
import { WeatherRadarCard } from '../telemetry/WeatherRadarCard'
import { RaceControlMessagesCard } from '../telemetry/RaceControlMessagesCard'
import { telemetryDelayService } from '../../services/telemetryDelayService'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import {
  Tv,
  Radio,
  Activity,
  Flame,
  Gauge,
  Compass,
  AlertTriangle,
  Volume2,
  Maximize2,
  Play,
  Pause,
  Clock,
  Layers,
  Sliders,
  Search,
} from 'lucide-react'

// Official FIA session formats supported with adaptive layouts
export type PitWallSessionFormat =
  | 'AUTO'
  | 'RACE'
  | 'QUALIFYING'
  | 'PRACTICE'
  | 'SPRINT'
  | 'SPRINT_QUALIFYING'

export type ViewLayoutMode =
  | 'SPLIT' // Big Video & Comms left (7 cols) + Tower right (5 cols)
  | 'CINEMA' // Full-width Big Video (12 cols) across top + Telemetry below
  | 'TOWER_FOCUS' // Leaderboard expanded across full width
  | 'COCKPIT_HUD' // Selected Driver full telemetry + video + radio

export const PitWallCommandView: React.FC = () => {
  // Session Format & View Layout State
  const [selectedFormat, setSelectedFormat] = useState<PitWallSessionFormat>('AUTO')
  const [layoutMode, setLayoutMode] = useState<ViewLayoutMode>('SPLIT')
  const [videoMode, setVideoMode] = useState<'big' | 'theater'>('big')
  const [selectedDriverNumber, setSelectedDriverNumber] = useState<string>('16') // Default Charles Leclerc
  const [filterQuery, setFilterQuery] = useState<string>('')
  const [ferrariOnlyFilter, setFerrariOnlyFilter] = useState<boolean>(false)

  // Real-time F1 SignalR Data
  const [status, setStatus] = useState<F1LiveStatus | null>(SNAPSHOT_STATUS)
  const [nextSession, setNextSession] = useState<F1LiveNextSession | null>(SNAPSHOT_NEXT_SESSION)
  const [timingDrivers, setTimingDrivers] = useState<F1LiveDriverTiming[]>(SNAPSHOT_TIMING_DRIVERS)
  const [weather, setWeather] = useState<F1LiveWeather | null>(SNAPSHOT_WEATHER)
  const [clock, setClock] = useState<F1LiveClock | null>(SNAPSHOT_STATUS.clock || null)
  const [remainingTimeDisplay, setRemainingTimeDisplay] = useState<string>('00:15:37')
  const [raceControlLogs, setRaceControlLogs] = useState<Array<{
    time: string
    category: string
    message: string
    flag?: string
    scope?: string
  }>>(
    SNAPSHOT_RACE_CONTROL.map((r) => ({
      time: r.Utc,
      category: r.Category,
      message: r.Message,
      flag: r.Flag,
      scope: r.Scope,
    }))
  )
  const [radioMessages, setRadioMessages] = useState<F1LiveTeamRadioMessage[]>([])
  const [activeRadioAudio, setActiveRadioAudio] = useState<{
    url: string
    driverNumber: string | null
    name: string | null
  } | null>(null)
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [lastHeartbeat, setLastHeartbeat] = useState<Date>(new Date())

  // Streaming Video Provider
  const [activeStreamProvider, setActiveStreamProvider] = useState<StreamProvider | null>(null)
  const [backupStreamProvider, setBackupStreamProvider] = useState<StreamProvider | null>(null)
  const [sessionName, setSessionName] = useState<string>('Qualifying')

  // Audio element reference for real FOM radio stream
  const radioAudioRef = useRef<HTMLAudioElement | null>(null)

  // 1. Initial Load & Streaming Provider Sync
  useEffect(() => {
    setActiveStreamProvider(streamingProviderService.getActiveProvider())
    setBackupStreamProvider(streamingProviderService.getBackupProvider())
    setSessionName(streamingProviderService.getCurrentSession())
  }, [])

  // 2. Poll F1 Live Timing Daemon every 1 second
  useEffect(() => {
    let isMounted = true

    const fetchLiveTelemetry = async () => {
      try {
        const [stat, timing, wx, rc, radio, nextSess] = await Promise.all([
          f1LiveApiClient.getStatus(),
          f1LiveApiClient.getTiming(),
          f1LiveApiClient.getWeather(),
          f1LiveApiClient.getRaceControl(),
          f1LiveApiClient.getTeamRadio(),
          f1LiveApiClient.getNextSession(),
        ])

        if (!isMounted) return

        // Push into historical telemetry buffer for video broadcast sync
        if (timing?.drivers && timing.drivers.length > 0) {
          telemetryDelayService.pushSnapshot({
            timingDrivers: timing.drivers,
            status: stat,
            weather: wx,
            clock: stat?.clock || null,
            raceControl: rc || [],
            radioMessages: radio?.messages || [],
            nextSession: nextSess,
            sessionName: stat?.session?.name || timing.session || 'Practice 3',
          })
        }

        // Only update UI immediately if delay is 0s (Live Instantaneous Mode)
        if (telemetryDelayService.getDelay() === 0) {
          if (stat) {
            setStatus(stat)
            if (stat.clock) setClock(stat.clock)
            if (stat.session?.name) setSessionName(stat.session.name)
          }
          if (nextSess) {
            setNextSession(nextSess)
          }
          if (timing?.drivers && timing.drivers.length > 0) {
            setTimingDrivers(timing.drivers)
          }
          if (wx) setWeather(wx)
          if (rc) setRaceControlLogs(rc)
          if (radio?.messages && radio.messages.length > 0) {
            setRadioMessages(radio.messages)
          }
        }

        setLastHeartbeat(new Date())
        setIsLoading(false)
      } catch (err) {
        console.warn('[PitWallCommandView] Telemetry sync error:', err)
        if (isMounted) setIsLoading(false)
      }
    }

    fetchLiveTelemetry()
    const interval = setInterval(fetchLiveTelemetry, 1000)
    return () => {
      isMounted = false
      clearInterval(interval)
    }
  }, [])

  // 2b. Delayed Telemetry Playback Resolver (Smoothly replays buffered telemetry when delay > 0)
  useEffect(() => {
    const applyDelayedTelemetry = () => {
      const delay = telemetryDelayService.getDelay()
      if (delay > 0) {
        const res = telemetryDelayService.getSnapshotAtDelay(delay)
        if (res.snapshot) {
          setTimingDrivers(res.snapshot.timingDrivers)
          if (res.snapshot.weather) setWeather(res.snapshot.weather)
          if (res.snapshot.clock) setClock(res.snapshot.clock)
          if (res.snapshot.raceControl) setRaceControlLogs(res.snapshot.raceControl)
          if (res.snapshot.radioMessages) setRadioMessages(res.snapshot.radioMessages)
          if (res.snapshot.status) setStatus(res.snapshot.status)
        }
      }
    }

    const interval = setInterval(applyDelayedTelemetry, 500)
    const unsubscribe = telemetryDelayService.subscribe(() => {
      applyDelayedTelemetry()
    })

    return () => {
      clearInterval(interval)
      unsubscribe()
    }
  }, [])

  // Intelligent Pre-Session Transition Engine
  const isCurrentFinalised = status?.session?.status === 'Finalised'
  const isUpcomingWithinWindow = Boolean(
    nextSession &&
    (isCurrentFinalised || (nextSession.minutes_away !== undefined && nextSession.minutes_away <= 105))
  )

  // 3. Extrapolate session countdown timer
  useEffect(() => {
    if (isUpcomingWithinWindow && nextSession?.session_time) {
      const targetMs = new Date(nextSession.session_time).getTime()
      const updateUpcomingCountdown = () => {
        const diffSeconds = Math.max(0, Math.floor((targetMs - Date.now()) / 1000))
        const h = String(Math.floor(diffSeconds / 3600)).padStart(2, '0')
        const m = String(Math.floor((diffSeconds % 3600) / 60)).padStart(2, '0')
        const s = String(diffSeconds % 60).padStart(2, '0')
        setRemainingTimeDisplay(`${h}:${m}:${s}`)
      }

      updateUpcomingCountdown()
      const timer = setInterval(updateUpcomingCountdown, 1000)
      return () => clearInterval(timer)
    }

    if (!clock?.remaining) return

    const match = clock.remaining.match(/^(\d{2}):(\d{2}):(\d{2})$/)
    if (!match) {
      setRemainingTimeDisplay(clock.remaining)
      return
    }

    let totalSeconds =
      parseInt(match[1], 10) * 3600 +
      parseInt(match[2], 10) * 60 +
      parseInt(match[3], 10)

    const timer = setInterval(() => {
      if (clock.extrapolating && totalSeconds > 0) {
        totalSeconds -= 1
      }
      const h = String(Math.floor(totalSeconds / 3600)).padStart(2, '0')
      const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0')
      const s = String(totalSeconds % 60).padStart(2, '0')
      setRemainingTimeDisplay(`${h}:${m}:${s}`)
    }, 1000)

    return () => clearInterval(timer)
  }, [isUpcomingWithinWindow, nextSession?.session_time, clock?.remaining, clock?.extrapolating])

  // 4. Derive effective session format (Auto detect or user forced)
  const effectiveSessionFormat: 'RACE' | 'QUALIFYING' | 'PRACTICE' | 'SPRINT' | 'SPRINT_QUALIFYING' =
    useMemo(() => {
      if (selectedFormat !== 'AUTO') return selectedFormat

      if (isUpcomingWithinWindow && nextSession?.session) {
        const nextKey = nextSession.session.toLowerCase()
        if (nextKey === 'qualifying') return 'QUALIFYING'
        if (nextKey === 'race') return 'RACE'
        if (nextKey === 'sprint') return 'SPRINT'
        if (nextKey === 'sprint_qualifying' || nextKey.includes('shootout')) return 'SPRINT_QUALIFYING'
        if (nextKey.startsWith('fp') || nextKey.includes('practice')) return 'PRACTICE'
      }

      const rawName = (status?.session?.name || sessionName || '').toLowerCase()
      const rawType = (status?.session?.type || '').toLowerCase()

      if (rawName.includes('sprint shootout') || rawName.includes('sprint qual') || rawType.includes('sprint qual')) {
        return 'SPRINT_QUALIFYING'
      }
      if (rawName.includes('sprint') && !rawName.includes('qual') && !rawType.includes('qual')) {
        return 'SPRINT'
      }
      if (rawName.includes('qualifying') || rawName.includes('quali') || rawType.includes('qual')) {
        return 'QUALIFYING'
      }
      if (rawName.includes('practice') || rawType.includes('practice') || rawName.includes('fp')) {
        return 'PRACTICE'
      }
      if (rawType === 'race' || rawName === 'race' || (rawName.includes('race') && !rawName.includes('qual') && !rawName.includes('practice'))) {
        return 'RACE'
      }
      return 'QUALIFYING'
    }, [selectedFormat, isUpcomingWithinWindow, nextSession?.session, status?.session?.name, status?.session?.type, sessionName])

  // Human-readable session display name
  const effectiveSessionDisplayName = useMemo(() => {
    if (isUpcomingWithinWindow && nextSession) {
      const sessTitle =
        nextSession.session === 'qualifying'
          ? 'Qualifying'
          : nextSession.session === 'race'
          ? 'Grand Prix Race'
          : nextSession.session === 'sprint'
          ? 'Sprint (100km)'
          : nextSession.session === 'sprint_qualifying'
          ? 'Sprint Qualifying'
          : nextSession.session.toUpperCase()

      return `${sessTitle} (Starts at 11:30 PM IST)`
    }
    return status?.session?.name || sessionName || 'Qualifying'
  }, [isUpcomingWithinWindow, nextSession, status?.session?.name, sessionName])

  // Handle Radio MP3 playback
  const handlePlayRadio = (msg: F1LiveTeamRadioMessage) => {
    if (!msg.audio_url) return

    if (activeRadioAudio?.url === msg.audio_url && isAudioPlaying) {
      radioAudioRef.current?.pause()
      setIsAudioPlaying(false)
      return
    }

    setActiveRadioAudio({
      url: msg.audio_url,
      driverNumber: msg.driver_number,
      name: msg.name,
    })

    if (radioAudioRef.current) {
      radioAudioRef.current.src = msg.audio_url
      radioAudioRef.current
        .play()
        .then(() => setIsAudioPlaying(true))
        .catch((e) => console.warn('Radio audio autoplay blocked:', e))
    }
  }

  // Selected driver object from leaderboard
  const selectedDriver = useMemo(() => {
    return (
      timingDrivers.find((d) => d.driver_number === selectedDriverNumber) ||
      timingDrivers[0] ||
      null
    )
  }, [timingDrivers, selectedDriverNumber])

  // Filtered leaderboard drivers
  const displayedDrivers = useMemo(() => {
    let list = [...timingDrivers]
    if (ferrariOnlyFilter) {
      list = list.filter((d) => d.team?.toLowerCase().includes('ferrari'))
    }
    if (filterQuery.trim()) {
      const q = filterQuery.toLowerCase().trim()
      list = list.filter(
        (d) =>
          d.name?.toLowerCase().includes(q) ||
          d.acronym?.toLowerCase().includes(q) ||
          d.team?.toLowerCase().includes(q) ||
          d.driver_number.includes(q)
      )
    }
    return list
  }, [timingDrivers, ferrariOnlyFilter, filterQuery])

  // Track Status Color Helper
  const trackStatusCode = status?.track_status?.status || '1'
  const trackStatusMessage = status?.track_status?.message || 'Track Clear'

  const trackStatusBadge = useMemo(() => {
    if (isUpcomingWithinWindow) {
      return {
        bg: 'bg-amber-950/50 border-amber-500/60 text-amber-300 font-bold',
        label: `UPCOMING // ${effectiveSessionFormat} GREEN LIGHT AT 11:30 PM IST (23:30 IST) · PADDOCK PREPARATION`,
      }
    }
    switch (trackStatusCode) {
      case '1':
        return { bg: 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400', label: 'GREEN FLAG // TRACK ALL CLEAR' }
      case '2':
        return { bg: 'bg-yellow-950/50 border-yellow-500/40 text-yellow-400', label: 'YELLOW FLAG // HAZARD ON TRACK' }
      case '4':
        return { bg: 'bg-amber-950/50 border-amber-500/60 text-amber-300', label: 'SAFETY CAR DEPLOYED (SC)' }
      case '5':
        return { bg: 'bg-[var(--rosso)]/20 border-[var(--rosso)] text-white', label: 'RED FLAG // SESSION SUSPENDED' }
      case '6':
        return { bg: 'bg-amber-950/40 border-amber-500/50 text-amber-400', label: 'VIRTUAL SAFETY CAR (VSC)' }
      case '7':
        return { bg: 'bg-[var(--graphite-800)] border-white/20 text-white', label: 'CHEQUERED FLAG // SESSION COMPLETED' }
      default:
        return { bg: 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400', label: trackStatusMessage }
    }
  }, [trackStatusCode, trackStatusMessage, isUpcomingWithinWindow, effectiveSessionFormat])

  // Sector status badge helper
  const renderSectorTime = (sector: { value: string | null; personal_best: boolean; overall_best: boolean }) => {
    if (!sector?.value) return <span className="text-[var(--graphite-400)]">--.---</span>
    let colorClass = 'text-[var(--graphite-200)]'
    if (sector.overall_best) colorClass = 'text-[var(--purple)] font-bold'
    else if (sector.personal_best) colorClass = 'text-[var(--green)] font-bold'
    else colorClass = 'text-[var(--yellow)] font-medium'

    return <span className={colorClass}>{sector.value}</span>
  }

  // Tyre badge helper
  const renderTyreBadge = (compound: string | null | undefined, laps: number | null | undefined, isNew?: boolean | string | null) => {
    if (!compound) return <span className="text-[var(--graphite-400)] text-[10px] font-mono">--</span>
    const c = compound.toUpperCase()
    let bg = 'bg-[var(--graphite-800)] text-white border-white/10'
    let letter = c[0] || '?'
    if (c.includes('SOFT')) bg = 'bg-[var(--rosso)]/20 text-[var(--rosso)] border-[var(--rosso)]/50'
    else if (c.includes('MEDIUM')) bg = 'bg-amber-950/50 text-[var(--yellow)] border-amber-500/50'
    else if (c.includes('HARD')) bg = 'bg-white/10 text-white border-white/40'
    else if (c.includes('INTER')) bg = 'bg-emerald-950/50 text-emerald-400 border-emerald-500/50'
    else if (c.includes('WET')) bg = 'bg-blue-950/50 text-blue-400 border-blue-500/50'

    return (
      <div className="flex items-center gap-1.5 font-mono">
        <span className={`w-5 h-5 border text-[10px] font-bold flex items-center justify-center ${bg}`}>
          {letter}
        </span>
        <span className="text-[10px] font-mono text-[var(--graphite-300)] tabular-nums">
          {laps !== null && laps !== undefined ? `${laps}L` : ''}
        </span>
        {isNew === true && (
          <span className="text-[8px] font-mono px-1 border border-emerald-500/40 bg-emerald-500/20 text-emerald-400 uppercase">
            N
          </span>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white flex flex-col font-sans select-none overflow-x-hidden">
      {/* Hidden audio element for team radio clips */}
      <audio
        ref={radioAudioRef}
        onEnded={() => setIsAudioPlaying(false)}
        onError={() => setIsAudioPlaying(false)}
        className="hidden"
      />

      {/* Top Mission Control Masthead */}
      <header className="border-b border-white/10 bg-[var(--black)] px-4 py-2.5 z-40 sticky top-14">
        <div className="max-w-[1920px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Branding & Session Name */}
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-2 px-2.5 py-1 font-mono text-[11px] font-bold tracking-widest border ${
                status?.live
                  ? 'bg-[var(--rosso)]/15 border-[var(--rosso)]/60 text-white'
                  : isUpcomingWithinWindow
                  ? 'bg-amber-950/50 border-amber-500/60 text-amber-300'
                  : 'bg-[var(--graphite-800)] border-white/10 text-[var(--graphite-300)]'
              }`}
            >
              <span
                className={`w-2 h-2 ${
                  status?.live
                    ? 'bg-[var(--rosso)]'
                    : isUpcomingWithinWindow
                    ? 'bg-amber-400'
                    : 'bg-[var(--graphite-400)]'
                }`}
              />
              <span>
                {status?.live
                  ? 'LIVE PIT WALL'
                  : isUpcomingWithinWindow
                  ? 'PRE-SESSION'
                  : 'SESSION ARCHIVE'}
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <h1 className="text-base font-display font-extrabold tracking-tight uppercase text-white">
                {status?.session?.meetingName || 'Formula 1 Grand Prix'}
              </h1>
              <span className="text-[11px] px-2 py-0.5 border border-white/10 bg-[var(--graphite-800)] text-[var(--graphite-300)] font-mono">
                {effectiveSessionDisplayName}
              </span>
              <span className="text-[11px] font-mono text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 bg-emerald-950/40">
                {status?.session?.circuitName || 'Autódromo'}
              </span>
            </div>
          </div>

          {/* Center: Session Adaptive Format Switcher */}
          <div className="flex items-center bg-[var(--graphite-800)] border border-white/10 p-0.5 overflow-x-auto">
            <button
              onClick={() => setSelectedFormat('AUTO')}
              className={`px-3 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors border ${
                selectedFormat === 'AUTO'
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
              }`}
              title="Automatically detect session format from official FOM feed"
            >
              AUTO ({effectiveSessionFormat})
            </button>
            <button
              onClick={() => setSelectedFormat('RACE')}
              className={`px-3 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors border ${
                effectiveSessionFormat === 'RACE' && selectedFormat !== 'AUTO'
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
              }`}
            >
              RACE
            </button>
            <button
              onClick={() => setSelectedFormat('QUALIFYING')}
              className={`px-3 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors border ${
                effectiveSessionFormat === 'QUALIFYING' && selectedFormat !== 'AUTO'
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
              }`}
            >
              QUALIFYING (Q1/2/3)
            </button>
            <button
              onClick={() => setSelectedFormat('PRACTICE')}
              className={`px-3 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors border ${
                effectiveSessionFormat === 'PRACTICE' && selectedFormat !== 'AUTO'
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
              }`}
            >
              PRACTICE (FP1/2/3)
            </button>
            <button
              onClick={() => setSelectedFormat('SPRINT')}
              className={`px-3 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors border ${
                effectiveSessionFormat === 'SPRINT' && selectedFormat !== 'AUTO'
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
              }`}
            >
              SPRINT
            </button>
            <button
              onClick={() => setSelectedFormat('SPRINT_QUALIFYING')}
              className={`px-3 py-1 font-mono text-[11px] font-bold tracking-wider transition-colors border ${
                effectiveSessionFormat === 'SPRINT_QUALIFYING' && selectedFormat !== 'AUTO'
                  ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                  : 'border-transparent text-[var(--graphite-400)] hover:text-white hover:bg-[var(--graphite-700)]'
              }`}
            >
              SPRINT QUALI
            </button>
          </div>

          {/* Right: Countdown Clock, Weather Sensors & Layout Modes */}
          <div className="flex items-center gap-3">
            {/* Session Countdown Clock */}
            <div className="flex items-center gap-2.5 px-3 py-1 bg-[var(--graphite-800)] border border-white/10 font-mono">
              <Clock className="w-3.5 h-3.5 text-[var(--yellow)]" />
              <div className="flex flex-col">
                <span className="text-[9px] text-[var(--graphite-400)] tracking-widest uppercase">
                  {isUpcomingWithinWindow
                    ? `COUNTDOWN TO ${effectiveSessionFormat}`
                    : clock?.extrapolating
                    ? 'SESSION REMAINING'
                    : 'SESSION CLOCK'}
                </span>
                <span className="text-sm font-bold text-white tracking-wider tabular-nums">
                  {remainingTimeDisplay}
                </span>
              </div>
            </div>

            {/* Weather Sensor Technical Block */}
            {weather && (
              <div className="hidden lg:flex items-center gap-3 px-3 py-1.5 bg-[var(--graphite-800)] border border-white/10 text-xs font-mono">
                <div className="flex items-center gap-1.5 text-[var(--graphite-300)]">
                  <Flame className="w-3.5 h-3.5 text-[var(--rosso)]" />
                  <span>TRK: <strong className="text-white tabular-nums">{weather.TrackTemp}°C</strong></span>
                </div>
                <div className="flex items-center gap-1.5 text-[var(--graphite-300)]">
                  <Activity className="w-3.5 h-3.5 text-[var(--blue)]" />
                  <span>AIR: <strong className="text-white tabular-nums">{weather.AirTemp}°C</strong></span>
                </div>
                <div className="flex items-center gap-1.5 text-[var(--graphite-300)]">
                  <Compass className="w-3.5 h-3.5 text-emerald-400" />
                  <span>WIND: <strong className="text-white tabular-nums">{weather.WindSpeed}km/h</strong></span>
                </div>
              </div>
            )}

            {/* Layout Mode Switcher */}
            <div className="flex items-center bg-[var(--graphite-800)] border border-white/10 p-0.5">
              <button
                onClick={() => {
                  setLayoutMode('SPLIT')
                  setVideoMode('big')
                }}
                title="Split (Video left, Timing right)"
                className={`p-1.5 transition-colors ${
                  layoutMode === 'SPLIT' && videoMode !== 'theater'
                    ? 'bg-[var(--graphite-700)] text-white font-bold'
                    : 'text-[var(--graphite-400)] hover:text-white'
                }`}
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setLayoutMode('CINEMA')
                  setVideoMode('theater')
                }}
                title="Theater Cinema (Full Width Video)"
                className={`p-1.5 transition-colors ${
                  layoutMode === 'CINEMA' || videoMode === 'theater'
                    ? 'bg-[var(--rosso)] text-white font-bold'
                    : 'text-[var(--graphite-400)] hover:text-white'
                }`}
              >
                <Tv className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayoutMode('TOWER_FOCUS')}
                title="Timing Tower Expanded"
                className={`p-1.5 transition-colors ${
                  layoutMode === 'TOWER_FOCUS' ? 'bg-[var(--graphite-700)] text-white' : 'text-[var(--graphite-400)] hover:text-white'
                }`}
              >
                <Sliders className="w-4 h-4" />
              </button>
              <button
                onClick={() => setLayoutMode('COCKPIT_HUD')}
                title="Cockpit HUD"
                className={`p-1.5 transition-colors ${
                  layoutMode === 'COCKPIT_HUD' ? 'bg-[var(--graphite-700)] text-white' : 'text-[var(--graphite-400)] hover:text-white'
                }`}
              >
                <Gauge className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Real-time Track Status & Active Audio Banner */}
        <div className="max-w-[1920px] mx-auto mt-2 pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <div className={`px-2.5 py-1 border text-[11px] font-bold tracking-wider ${trackStatusBadge.bg}`}>
              {trackStatusBadge.label}
            </div>
            {raceControlLogs.length > 0 && (
              <div className="text-[var(--graphite-200)] flex items-center gap-2 truncate max-w-xl">
                <AlertTriangle className="w-3.5 h-3.5 text-[var(--yellow)] shrink-0" />
                <span className="text-[var(--graphite-400)] font-mono">
                  [{raceControlLogs[0]?.time ? (raceControlLogs[0].time.includes('T') ? raceControlLogs[0].time.split('T')[1]?.slice(0, 8) : raceControlLogs[0].time.slice(0, 8)) : 'LIVE'}]:
                </span>
                <span className="text-white truncate">{raceControlLogs[0]?.message}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            {/* Live Playing Radio Indicator */}
            {activeRadioAudio && (
              <div className="flex items-center gap-2 px-2.5 py-1 bg-purple-950/60 border border-purple-500/50 text-purple-300">
                <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                <span>
                  TRANSMITTING: #{activeRadioAudio.driverNumber} {activeRadioAudio.name}
                </span>
                <button
                  onClick={() => {
                    if (radioAudioRef.current) {
                      if (isAudioPlaying) {
                        radioAudioRef.current.pause()
                        setIsAudioPlaying(false)
                      } else {
                        radioAudioRef.current.play()
                        setIsAudioPlaying(true)
                      }
                    }
                  }}
                  className="ml-1 p-0.5 hover:text-white"
                >
                  {isAudioPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 text-white" />}
                </button>
              </div>
            )}

            <DataProvenanceBadge
              provenance={
                status?.provenance ||
                createProvenance(
                  'livetiming.formula1.com',
                  'https://livetiming.formula1.com/signalrcore (f1-live-api)',
                  'HISTORICAL',
                  'OFFICIALLY_VERIFIED'
                )
              }
            />
          </div>
        </div>
      </header>

      {/* Telemetry Delay & Broadcast Video Sync Controller */}
      <div className="max-w-[1920px] w-full mx-auto px-3 pt-2">
        <TelemetryDelayController />
      </div>

      {/* Main Multi-Pane Viewport Grid */}
      <div className="flex-1 max-w-[1920px] w-full mx-auto p-3 grid grid-cols-1 xl:grid-cols-12 gap-3">
        {/* LEFT / TOP STAGE: Big Broadcast Video & Comms & Thermals */}
        {(layoutMode === 'SPLIT' || layoutMode === 'CINEMA' || layoutMode === 'COCKPIT_HUD') && (
          <div
            className={`flex flex-col gap-3 ${
              layoutMode === 'CINEMA' || videoMode === 'theater'
                ? 'xl:col-span-12'
                : layoutMode === 'COCKPIT_HUD'
                ? 'xl:col-span-6'
                : 'xl:col-span-7'
            }`}
          >
            {/* Big Video Stage Controls */}
            <div className="flex items-center justify-between p-2.5 bg-[var(--graphite-900)] border border-white/10">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-2.5 py-1 bg-[var(--rosso)]/15 border border-[var(--rosso)]/50 text-white font-mono text-xs font-bold">
                  <span className="w-2 h-2 bg-[var(--rosso)]" />
                  <span>BROADCAST STAGE</span>
                </div>

                <button
                  onClick={() => {
                    setVideoMode('big')
                    if (layoutMode === 'CINEMA') setLayoutMode('SPLIT')
                  }}
                  className={`px-3 py-1 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors border ${
                    videoMode === 'big' && layoutMode !== 'CINEMA'
                      ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                      : 'text-[var(--graphite-400)] hover:text-white bg-[var(--graphite-800)] border-white/10'
                  }`}
                >
                  <Tv className="w-3.5 h-3.5" />
                  <span>SPLIT</span>
                </button>

                <button
                  onClick={() => {
                    setVideoMode('theater')
                    setLayoutMode('CINEMA')
                  }}
                  className={`px-3 py-1 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors border ${
                    videoMode === 'theater' || layoutMode === 'CINEMA'
                      ? 'bg-[var(--graphite-700)] text-white border-white/30'
                      : 'text-[var(--graphite-400)] hover:text-white bg-[var(--graphite-800)] border-white/10'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>THEATER</span>
                </button>
              </div>

              <div className="flex items-center gap-3 font-mono text-[11px]">
                {backupStreamProvider && (
                  <button
                    onClick={() => {
                      const temp = activeStreamProvider
                      setActiveStreamProvider(backupStreamProvider)
                      setBackupStreamProvider(temp)
                    }}
                    className="px-2.5 py-1 bg-[var(--graphite-800)] hover:bg-[var(--graphite-700)] border border-white/10 text-[var(--graphite-200)] transition text-[10px] flex items-center gap-1.5"
                    title="Switch to backup stream provider"
                  >
                    <Layers className="w-3 h-3 text-[var(--yellow)]" />
                    <span>BACKUP FEED</span>
                  </button>
                )}
                <span className="text-[var(--graphite-400)] hidden sm:inline font-mono">
                  ACTIVE: #{selectedDriver?.driver_number || '16'} {selectedDriver?.acronym || 'LEC'}
                </span>
              </div>
            </div>

            {/* BIG LIVE VIDEO DISPLAY */}
            <div
              className={`overflow-hidden border border-white/10 bg-[var(--black)] w-full relative ${
                layoutMode === 'CINEMA' || videoMode === 'theater'
                  ? 'aspect-[21/9] min-h-[500px] lg:min-h-[640px]'
                  : 'aspect-video min-h-[460px] md:min-h-[520px] xl:min-h-[580px]'
              }`}
            >
              <LiveRaceVideoPlayer
                activeProvider={activeStreamProvider}
                backupProvider={backupStreamProvider}
                sessionName={status?.session?.name || sessionName}
                onSwitchToBackup={() => {
                  const temp = activeStreamProvider
                  setActiveStreamProvider(backupStreamProvider)
                  setBackupStreamProvider(temp)
                }}
              />
            </div>

            {/* Team Radio Stations & Cockpit Powertrain Split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 flex-1">
              {/* Left Column: FOM LIVE TEAM RADIO STATION + WEATHER RADAR */}
              <div className="flex flex-col gap-3">
                {/* FOM LIVE TEAM RADIO STATION */}
                <div className="border border-white/10 bg-[var(--graphite-900)] p-3 flex flex-col min-h-[260px]">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Radio className="w-4 h-4 text-[var(--rosso)]" />
                      <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-white">
                        FOM TEAM RADIO COMMS
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 border border-white/10 bg-[var(--graphite-800)] text-[var(--graphite-300)] tabular-nums">
                      {radioMessages.length} CAPTURES
                    </span>
                  </div>

                  <div className="mt-2 space-y-1.5 overflow-y-auto max-h-[260px] pr-1">
                    {radioMessages.length === 0 ? (
                      <div className="p-6 text-center text-[var(--graphite-400)] text-xs font-mono">
                        Awaiting team radio transmissions from F1 race control...
                      </div>
                    ) : (
                      radioMessages.map((msg, idx) => {
                        const isThisPlaying =
                          activeRadioAudio?.url === msg.audio_url && isAudioPlaying
                        return (
                          <div
                            key={msg.audio_url || idx}
                            onClick={() => handlePlayRadio(msg)}
                            className={`p-2 border transition-colors cursor-pointer flex items-center justify-between ${
                              isThisPlaying
                                ? 'bg-purple-950/40 border-purple-500/60'
                                : 'bg-[var(--graphite-800)] border-white/10 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <button className="w-7 h-7 bg-[var(--graphite-700)] hover:bg-[var(--graphite-600)] flex items-center justify-center text-white shrink-0">
                                {isThisPlaying ? (
                                  <Pause className="w-3.5 h-3.5 text-purple-400" />
                                ) : (
                                  <Play className="w-3.5 h-3.5 text-white" />
                                )}
                              </button>
                              <div className="flex flex-col">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-mono font-bold text-xs text-white">
                                    #{msg.driver_number} {msg.acronym || msg.name}
                                  </span>
                                  <span className="text-[10px] font-mono px-1 border border-white/10 bg-[var(--ink)] text-[var(--graphite-400)]">
                                    {msg.team}
                                  </span>
                                </div>
                                <span className="text-[10px] font-mono text-[var(--graphite-400)] tabular-nums">
                                  {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : 'RECENT'}
                                </span>
                              </div>
                            </div>

                            {isThisPlaying && (
                              <div className="flex items-center gap-0.5">
                                <span className="w-1 h-3 bg-purple-400" />
                                <span className="w-1 h-5 bg-purple-400" />
                                <span className="w-1 h-2 bg-purple-400" />
                              </div>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>
                </div>

                {/* FIA RACE CONTROL DIRECTIVES */}
                <RaceControlMessagesCard messages={raceControlLogs} />

                {/* LIVE FIA METEOROLOGICAL RADAR */}
                <WeatherRadarCard
                  weather={weather}
                  circuitName={status?.session?.circuitName}
                />
              </div>

              {/* 4-WHEEL TYRE THERMALS & ICE COCKPIT */}
              <div className="border border-white/10 bg-[var(--graphite-900)] p-3 flex flex-col">
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[var(--rosso)]" />
                    <h3 className="font-mono text-xs font-bold tracking-wider uppercase text-white">
                      DRIVER TELEMETRY // #{selectedDriver?.driver_number || '16'} {selectedDriver?.acronym || 'LEC'}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono text-[var(--yellow)] font-bold">
                    {selectedDriver?.team || 'Ferrari'}
                  </span>
                </div>

                <div className="mt-2 flex-1">
                  <TyreEngineTelemetryCard
                    driver={selectedDriver}
                    weather={weather}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RIGHT / LOWER STAGE: ADAPTIVE TIMING TOWER WORKSTATION */}
        <div
          className={`flex flex-col gap-3 ${
            layoutMode === 'CINEMA' || videoMode === 'theater'
              ? 'xl:col-span-12'
              : layoutMode === 'TOWER_FOCUS'
              ? 'xl:col-span-12'
              : layoutMode === 'COCKPIT_HUD'
              ? 'xl:col-span-6'
              : 'xl:col-span-5'
          }`}
        >
          {/* Header & Leaderboard Filters */}
          <div className="p-3 bg-[var(--graphite-900)] border border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-400" />
              <h2 className="font-mono text-sm font-bold tracking-wider uppercase text-white">
                FIA TIMING TOWER
              </h2>
              <span className="text-[11px] font-mono px-2 py-0.5 border border-white/10 bg-[var(--graphite-800)] text-[var(--graphite-300)] tabular-nums">
                {displayedDrivers.length} CARS
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 border border-[var(--rosso)]/40 bg-[var(--rosso)]/15 text-white font-bold uppercase">
                {effectiveSessionFormat}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Search Driver */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--graphite-400)]" />
                <input
                  type="text"
                  placeholder="Filter driver/team..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="pl-8 pr-3 py-1 bg-[var(--graphite-800)] border border-white/10 text-xs font-mono text-white placeholder-[var(--graphite-400)] focus:outline-none focus:border-[var(--rosso)]"
                />
              </div>

              {/* Ferrari Tifosi Filter */}
              <button
                onClick={() => setFerrariOnlyFilter(!ferrariOnlyFilter)}
                className={`px-3 py-1 font-mono text-xs font-bold transition-all border ${
                  ferrariOnlyFilter
                    ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                    : 'bg-[var(--graphite-800)] text-[var(--graphite-400)] hover:text-white border-white/10'
                }`}
              >
                FERRARI ONLY
              </button>
            </div>
          </div>

          {/* ADAPTIVE TABLE WORKSTATION */}
          <div className="border border-white/10 bg-[var(--graphite-900)] overflow-hidden flex-1 flex flex-col">
            <div className="overflow-x-auto flex-1">
              <table className="w-full text-left font-mono border-collapse text-xs">
                <thead>
                  <tr className="bg-[var(--graphite-800)] text-[var(--graphite-400)] text-[10px] tracking-wider uppercase border-b border-white/10 sticky top-0 z-20">
                    <th className="py-2.5 px-2 text-center w-12 font-bold">POS</th>
                    <th className="py-2.5 px-2 font-bold">DRIVER</th>
                    {effectiveSessionFormat === 'SPRINT' && (
                      <th className="py-2.5 px-2 text-center font-bold">PTS</th>
                    )}
                    <th className="py-2.5 px-2 font-bold">TYRE</th>
                    {effectiveSessionFormat === 'RACE' && (
                      <>
                        <th className="py-2.5 px-2 text-right font-bold">GAP</th>
                        <th className="py-2.5 px-2 text-right font-bold">INT</th>
                        <th className="py-2.5 px-2 text-right font-bold">LAST LAP</th>
                      </>
                    )}
                    {(effectiveSessionFormat === 'QUALIFYING' ||
                      effectiveSessionFormat === 'SPRINT_QUALIFYING') && (
                      <>
                        <th className="py-2.5 px-2 text-right font-bold">BEST LAP</th>
                        <th className="py-2.5 px-2 text-right font-bold">GAP TO P1</th>
                        <th className="py-2.5 px-2 text-right font-bold">CUTOFF</th>
                      </>
                    )}
                    {effectiveSessionFormat === 'PRACTICE' && (
                      <>
                        <th className="py-2.5 px-2 text-right font-bold">BEST LAP</th>
                        <th className="py-2.5 px-2 text-right font-bold">GAP TO P1</th>
                        <th className="py-2.5 px-2 text-center font-bold">LAPS</th>
                      </>
                    )}
                    <th className="py-2.5 px-2 text-right font-bold">S1</th>
                    <th className="py-2.5 px-2 text-right font-bold">S2</th>
                    <th className="py-2.5 px-2 text-right font-bold">S3</th>
                    <th className="py-2.5 px-2 text-center font-bold">MICRO SECTORS</th>
                    {effectiveSessionFormat === 'RACE' && (
                      <th className="py-2.5 px-2 text-center font-bold">PITS</th>
                    )}
                    <th className="py-2.5 px-2 text-right font-bold">SPEED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {displayedDrivers.map((driver, index) => {
                    const posNum = parseInt(driver.position || String(index + 1), 10) || (index + 1)
                    const isSelected = driver.driver_number === selectedDriverNumber
                    const isLeclerc = driver.driver_number === '16' || driver.acronym === 'LEC'
                    const isHamilton = driver.driver_number === '44' || driver.acronym === 'HAM'
                    const isFerrari = isLeclerc || isHamilton || Boolean(driver.team?.toLowerCase().includes('ferrari'))

                    const isQualiCutoffRow =
                      effectiveSessionFormat === 'QUALIFYING' &&
                      (posNum === 15 || posNum === 10)
                    const isDangerZone =
                      effectiveSessionFormat === 'QUALIFYING' && posNum >= 16

                    const isSprintPointsCutoffRow =
                      effectiveSessionFormat === 'SPRINT' && posNum === 8
                    const sprintPoints =
                      effectiveSessionFormat === 'SPRINT'
                        ? posNum <= 8
                          ? 9 - posNum
                          : 0
                        : 0

                    return (
                      <React.Fragment key={driver.driver_number}>
                        <tr
                          onClick={() => setSelectedDriverNumber(driver.driver_number)}
                          className={`cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-[var(--graphite-800)] border-l-2 border-l-white'
                              : isFerrari
                              ? 'bg-[var(--graphite-800)]/60 border-l-2 border-l-[var(--rosso)] hover:bg-[var(--graphite-800)]'
                              : isDangerZone
                              ? 'bg-rose-950/20 hover:bg-rose-950/40'
                              : 'hover:bg-[var(--graphite-800)]'
                          }`}
                        >
                          {/* POS */}
                          <td className="py-2 px-2 text-center font-display font-extrabold">
                            <span
                              className={`inline-block w-6 text-center tabular-nums text-sm ${
                                isFerrari
                                  ? 'text-white'
                                  : posNum === 1
                                  ? 'text-[var(--yellow)]'
                                  : posNum <= 3
                                  ? 'text-white'
                                  : isDangerZone
                                  ? 'text-red-400'
                                  : 'text-[var(--graphite-300)]'
                              }`}
                            >
                              {posNum}
                            </span>
                          </td>

                          {/* DRIVER */}
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-2">
                              <span
                                className="w-1 h-3.5 shrink-0"
                                style={{
                                  backgroundColor: isFerrari
                                    ? '#DC0000'
                                    : driver.team_colour
                                    ? `#${driver.team_colour}`
                                    : '#555',
                                }}
                              />
                              <div className="flex flex-col">
                                <div className="flex items-center gap-1.5">
                                  <span className={`font-bold tracking-wider font-display uppercase ${isFerrari ? 'text-white' : 'text-white'}`}>
                                    {driver.acronym || driver.name}
                                  </span>
                                  <span className={`text-[10px] tabular-nums font-mono ${isFerrari ? 'text-white/80' : 'text-[var(--graphite-400)]'}`}>
                                    #{driver.driver_number}
                                  </span>
                                  {isFerrari && (
                                    <span className="px-1 py-0.2 bg-[var(--rosso)] text-white text-[8px] font-mono font-bold tracking-wider">
                                      FERRARI
                                    </span>
                                  )}
                                  {driver.in_pit && (
                                    <span className="px-1 py-0.2 border border-amber-500/40 bg-amber-500/20 text-amber-300 text-[9px] uppercase font-bold">
                                      PIT
                                    </span>
                                  )}
                                  {driver.retired && (
                                    <span className="px-1 py-0.2 border border-red-500/40 bg-red-600/30 text-red-400 text-[9px] uppercase font-bold">
                                      OUT
                                    </span>
                                  )}
                                </div>
                                <span className={`text-[9px] truncate max-w-[130px] ${isFerrari ? 'text-[var(--graphite-300)]' : 'text-[var(--graphite-400)]'}`}>
                                  {isFerrari ? 'Scuderia Ferrari' : driver.team}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* SPRINT POINTS */}
                          {effectiveSessionFormat === 'SPRINT' && (
                            <td className="py-2 px-2 text-center">
                              {sprintPoints > 0 ? (
                                <span className="px-1.5 py-0.5 border border-emerald-500/40 bg-emerald-500/20 text-emerald-400 font-bold text-[10px] tabular-nums">
                                  +{sprintPoints}
                                </span>
                              ) : (
                                <span className="text-[var(--graphite-400)]/40 text-[10px] tabular-nums">0</span>
                              )}
                            </td>
                          )}

                          {/* TYRE COMPOUND & LAPS */}
                          <td className="py-2 px-2">
                            {renderTyreBadge(
                              driver.tyre_compound,
                              driver.tyre_laps,
                              driver.tyre_new
                            )}
                          </td>

                          {/* RACE SPECIFIC METRICS */}
                          {effectiveSessionFormat === 'RACE' && (
                            <>
                              <td className="py-2 px-2 text-right font-medium tabular-nums">
                                {driver.gap_to_leader ? (
                                  <span className="text-[var(--graphite-200)]">{driver.gap_to_leader}</span>
                                ) : posNum === 1 ? (
                                  <span className="text-[var(--yellow)] font-bold">LEADER</span>
                                ) : (
                                  <span className="text-[var(--graphite-400)]/40">--</span>
                                )}
                              </td>
                              <td className="py-2 px-2 text-right text-[var(--graphite-400)] tabular-nums">
                                {driver.interval || '--'}
                              </td>
                              <td className="py-2 px-2 text-right tabular-nums font-mono">
                                <span
                                  className={
                                    driver.last_lap_overall_best
                                      ? 'text-[var(--purple)] font-bold'
                                      : driver.last_lap_personal_best
                                      ? 'text-[var(--green)] font-bold'
                                      : 'text-[var(--graphite-200)]'
                                  }
                                >
                                  {driver.last_lap_time || '--.---'}
                                </span>
                              </td>
                            </>
                          )}

                          {/* QUALIFYING SPECIFIC METRICS */}
                          {(effectiveSessionFormat === 'QUALIFYING' ||
                            effectiveSessionFormat === 'SPRINT_QUALIFYING') && (
                            <>
                              <td className="py-2 px-2 text-right font-bold text-white tabular-nums">
                                {driver.best_lap_time || '--.---'}
                              </td>
                              <td className="py-2 px-2 text-right text-[var(--graphite-300)] tabular-nums">
                                {posNum === 1 ? (
                                  <span className="text-[var(--yellow)] font-bold">POLE</span>
                                ) : driver.gap_to_leader ? (
                                  driver.gap_to_leader
                                ) : (
                                  '--'
                                )}
                              </td>
                              <td className="py-2 px-2 text-right font-bold text-[10px]">
                                {isDangerZone ? (
                                  <span className="text-red-400 font-bold border border-red-500/40 px-1 bg-red-950/40">KNOCKOUT</span>
                                ) : (
                                  <span className="text-emerald-400 font-medium">SAFE</span>
                                )}
                              </td>
                            </>
                          )}

                          {/* PRACTICE SPECIFIC METRICS */}
                          {effectiveSessionFormat === 'PRACTICE' && (
                            <>
                              <td className="py-2 px-2 text-right font-bold text-white tabular-nums">
                                {driver.best_lap_time || '--.---'}
                              </td>
                              <td className="py-2 px-2 text-right text-[var(--graphite-300)] tabular-nums">
                                {posNum === 1 ? 'P1' : driver.gap_to_leader || '--'}
                              </td>
                              <td className="py-2 px-2 text-center text-[var(--graphite-400)] tabular-nums">
                                {driver.laps_completed ?? '--'}
                              </td>
                            </>
                          )}

                          {/* SECTOR 1, 2, 3 */}
                          <td className="py-2 px-2 text-right tabular-nums">
                            {renderSectorTime(driver.sectors[0])}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums">
                            {renderSectorTime(driver.sectors[1])}
                          </td>
                          <td className="py-2 px-2 text-right tabular-nums">
                            {renderSectorTime(driver.sectors[2])}
                          </td>

                          {/* MICRO SECTORS SEGMENT BAR */}
                          <td className="py-2 px-2">
                            <div className="flex items-center justify-center gap-0.5">
                              {driver.sectors.flatMap((sec, sIdx) =>
                                (sec?.segments || []).map((seg, segIdx) => {
                                  let bg = 'bg-[var(--graphite-600)]'
                                  if (seg.status === 2064) bg = 'bg-[var(--purple)]'
                                  else if (seg.status === 2048) bg = 'bg-[var(--green)]'
                                  else if (seg.status === 2049) bg = 'bg-[var(--yellow)]'
                                  return (
                                    <span
                                      key={`${sIdx}-${segIdx}`}
                                      className={`w-1.5 h-3 ${bg}`}
                                    />
                                  )
                                })
                              )}
                            </div>
                          </td>

                          {/* PITS */}
                          {effectiveSessionFormat === 'RACE' && (
                            <td className="py-2 px-2 text-center text-[var(--graphite-400)] tabular-nums">
                              {driver.stint_number ? `${driver.stint_number - 1}` : '0'}
                            </td>
                          )}

                          {/* SPEED TRAP */}
                          <td className="py-2 px-2 text-right text-[var(--graphite-400)] tabular-nums">
                            {driver.speed_traps?.st ? `${driver.speed_traps.st} km/h` : '--'}
                          </td>
                        </tr>

                        {/* QUALIFYING DANGER ZONE CUT-OFF LINE DIVIDER */}
                        {isQualiCutoffRow && (
                          <tr className="bg-[var(--rosso)]/10 border-y border-[var(--rosso)]/40">
                            <td
                              colSpan={13}
                              className="py-1 px-4 text-center font-mono font-bold text-[10px] tracking-widest text-[var(--rosso)] uppercase"
                            >
                              ▼ ELIMINATION CUT-OFF LINE // DRIVERS BELOW FACE KNOCKOUT ▼
                            </td>
                          </tr>
                        )}

                        {/* SPRINT POINTS ZONE CUT-OFF LINE DIVIDER */}
                        {isSprintPointsCutoffRow && (
                          <tr className="bg-emerald-500/10 border-y border-emerald-500/40">
                            <td
                              colSpan={13}
                              className="py-1 px-4 text-center font-mono font-bold text-[10px] tracking-widest text-emerald-400 uppercase"
                            >
                              ▲ SPRINT POINTS THRESHOLD (TOP 8 CARS RECEIVE FIA POINTS) ▲
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Micro-Sectors Matrix Component Expandable Drawer */}
            <div className="p-3 border-t border-white/10 bg-[var(--graphite-900)]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-mono font-bold text-[var(--graphite-300)] uppercase flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[var(--rosso)]" />
                  DETAILED MICRO-SECTORS (PURPLE = 2064, GREEN = 2048, YELLOW = 2049)
                </span>
                <span className="text-[10px] font-mono text-[var(--graphite-400)]">
                  REAL-TIME FOM DATA STREAM
                </span>
              </div>
              <MicroSectorsMatrix
                drivers={timingDrivers}
                activeSessionName={status?.session?.name || sessionName}
                selectedDriverNumber={selectedDriverNumber}
                onSelectDriver={(num) => setSelectedDriverNumber(num)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PitWallCommandView
