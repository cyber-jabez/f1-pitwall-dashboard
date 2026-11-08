import React, { useState, useEffect } from 'react'
import { jolpicaClient, RaceScheduleItem } from '../../services/jolpicaClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import {
  StatBlock,
  StatGrid,
  Select,
  Button,
  Badge,
  TableSkeleton,
  ErrorState,
  EmptyState,
} from '../common'
import { ChevronRight, RefreshCw, ExternalLink, Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react'

export const CalendarView: React.FC = () => {
  const [season, setSeason] = useState('current')
  const [races, setRaces] = useState<RaceScheduleItem[]>([])
  const [selectedRace, setSelectedRace] = useState<RaceScheduleItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)

  const loadCalendar = async (targetSeason: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await jolpicaClient.getRaceSchedule(targetSeason)
      setRaces(res.data)
      setProvenance(res.provenance)
      if (res.data.length > 0) {
        setSelectedRace(res.data[0])
      } else {
        setSelectedRace(null)
      }
    } catch {
      setError('Unable to load official race schedule from Jolpica/Ergast API.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCalendar(season)
  }, [season])

  const totalRounds = races.length
  const sprintCount = races.filter((r) => Boolean(r.Sprint)).length

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="FIA FORMULA ONE WORLD CHAMPIONSHIP // SCHEDULE PROTOCOL"
        title="RACE CALENDAR"
        subtitle="Official Grand Prix weekend calendar, session schedules, and circuit coordinates."
        contextBadge={
          provenance ? (
            <DataProvenanceBadge
              provenance={provenance}
              title={`FIA Schedule // Season: ${season.toUpperCase()}`}
            />
          ) : undefined
        }
      >
        <div className="flex items-center gap-2">
          <Select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            aria-label="Select Championship Schedule Season"
          >
            <option value="current">CURRENT SEASON (OFFICIAL FIA)</option>
            <option value="2024">2024 SEASON (24 RACES)</option>
            <option value="2023">2023 SEASON (22 RACES)</option>
            <option value="2022">2022 SEASON (22 RACES)</option>
          </Select>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadCalendar(season)}
            isLoading={loading}
            aria-label="Refresh calendar"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </PageHeader>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* Stat Blocks Hero Strip: Total Rounds, Sprints, Selected Event */}
        {!loading && !error && races.length > 0 && (
          <div className="border-b border-white/[0.08] pb-6">
            <StatGrid columns={4}>
              <StatBlock
                label="TOTAL ROUNDS"
                value={totalRounds}
                sublabel="Confirmed World Championship Races"
                size="md"
              />
              <StatBlock
                label="SPRINT WEEKENDS"
                value={sprintCount}
                sublabel="Saturday 100km Sprint Races"
                size="md"
              />
              <StatBlock
                label="SELECTED ROUND"
                value={selectedRace ? `R${String(selectedRace.round).padStart(2, '0')}` : '—'}
                sublabel={selectedRace ? selectedRace.Circuit.Location.country.toUpperCase() : ''}
                size="md"
              />
              <StatBlock
                label="CIRCUIT VENUE"
                value={selectedRace ? selectedRace.Circuit.circuitName : '—'}
                sublabel={selectedRace ? `${selectedRace.Circuit.Location.locality}` : ''}
                size="sm"
              />
            </StatGrid>
          </div>
        )}

        {/* Content Layout */}
        {loading ? (
          <TableSkeleton rows={10} />
        ) : error ? (
          <ErrorState
            error={error}
            detail="Unable to fetch official schedule from Ergast API. Please retry."
            onRetry={() => loadCalendar(season)}
          />
        ) : races.length === 0 ? (
          <EmptyState
            title="NO GRAND PRIX EVENTS"
            message="No confirmed race events returned for this season schedule."
            actionLabel="VIEW CURRENT SEASON"
            onAction={() => setSeason('current')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Typographic Schedule List (7 cols) */}
            <div className="lg:col-span-7 flex flex-col divide-y divide-white/[0.05] border-t border-b border-white/[0.08]">
              {races.map((race, idx) => {
                const isSelected = selectedRace?.round === race.round
                const hasSprint = Boolean(race.Sprint)
                const isNextRace = idx === 0 // or closest upcoming

                return (
                  <div
                    key={race.round}
                    onClick={() => setSelectedRace(race)}
                    tabIndex={0}
                    role="button"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelectedRace(race)
                    }}
                    className={`group relative p-3 sm:px-4 cursor-pointer transition-colors duration-150 flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:bg-graphite-800 ${
                      isSelected
                        ? 'bg-graphite-800'
                        : 'hover:bg-graphite-900'
                    }`}
                  >
                    {/* Active Left Indicator */}
                    <span
                      className={`absolute left-0 top-0 bottom-0 w-[2px] transition-opacity ${
                        isSelected || isNextRace
                          ? 'bg-rosso opacity-100'
                          : 'bg-rosso opacity-0 group-hover:opacity-100'
                      }`}
                    />

                    {/* Round & Race Identity */}
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-display font-bold text-xl sm:text-2xl text-graphite-300 w-9 shrink-0 tabular-nums leading-none">
                        {String(race.round).padStart(2, '0')}
                      </span>

                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-graphite-400 truncate">
                            {race.Circuit.Location.country}
                          </span>
                          {hasSprint && (
                            <Badge variant="green" size="sm">
                              SPRINT
                            </Badge>
                          )}
                          {isNextRace && (
                            <Badge variant="rosso" size="sm">
                              NEXT EVENT
                            </Badge>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-white uppercase tracking-wide leading-tight truncate">
                          {race.raceName}
                        </h3>
                        <span className="text-xs text-graphite-400 font-mono truncate">
                          {race.Circuit.circuitName}
                        </span>
                      </div>
                    </div>

                    {/* Date & Action */}
                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                      <div className="text-right hidden sm:block">
                        <span className="text-[10px] text-graphite-400 block uppercase">RACE DATE</span>
                        <span className="text-white font-bold tabular-nums">{race.date}</span>
                      </div>
                      <ChevronRight
                        className={`w-4 h-4 transition-transform group-hover:translate-x-0.5 ${
                          isSelected ? 'text-rosso' : 'text-graphite-600'
                        }`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Right: Selected Race Weekend Telemetry & Session Timeline (5 cols) */}
            <div className="lg:col-span-5 sticky top-20">
              {selectedRace && (
                <div className="border border-white/[0.08] bg-graphite-900 p-5 sm:p-6 flex flex-col gap-6 font-mono text-xs select-none">
                  {/* Header */}
                  <div className="border-b border-white/[0.08] pb-4">
                    <div className="flex items-center justify-between mb-1.5">
                      <Badge variant="default" size="md">
                        ROUND {String(selectedRace.round).padStart(2, '0')} // {selectedRace.Circuit.Location.country.toUpperCase()}
                      </Badge>
                      {selectedRace.Sprint && (
                        <Badge variant="green" size="sm">
                          SPRINT FORMAT
                        </Badge>
                      )}
                    </div>
                    <h2 className="font-display font-bold text-2xl sm:text-3xl text-white uppercase tracking-tight leading-tight mt-2">
                      {selectedRace.raceName}
                    </h2>
                    <p className="text-xs text-graphite-400 font-sans mt-1">
                      {selectedRace.Circuit.circuitName}, {selectedRace.Circuit.Location.locality}
                    </p>
                  </div>

                  {/* Circuit Geolocation & Telemetry Specs */}
                  <div>
                    <span className="text-[10px] font-bold text-graphite-400 uppercase tracking-wider block mb-2">
                      CIRCUIT LOCATION & COORDINATES
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                        <span className="text-[10px] text-graphite-400 block uppercase">LATITUDE</span>
                        <span className="text-white font-bold tabular-nums">
                          {selectedRace.Circuit.Location.lat}° N
                        </span>
                      </div>
                      <div className="p-2.5 bg-graphite-800 border border-white/[0.05]">
                        <span className="text-[10px] text-graphite-400 block uppercase">LONGITUDE</span>
                        <span className="text-white font-bold tabular-nums">
                          {selectedRace.Circuit.Location.long}° E
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Weekend Session Schedule Timeline */}
                  <div>
                    <span className="text-[10px] font-bold text-graphite-400 uppercase tracking-wider block mb-2">
                      SESSION TIMELINE (UTC & LOCAL)
                    </span>
                    <div className="flex flex-col divide-y divide-white/[0.05] border border-white/[0.08] bg-graphite-800">
                      {selectedRace.FirstPractice && (
                        <div className="p-2.5 flex items-center justify-between">
                          <span className="font-display font-bold text-white uppercase">FREE PRACTICE 1</span>
                          <span className="tabular-nums text-graphite-300">
                            {selectedRace.FirstPractice.date} {selectedRace.FirstPractice.time || ''}
                          </span>
                        </div>
                      )}
                      {selectedRace.SecondPractice && (
                        <div className="p-2.5 flex items-center justify-between">
                          <span className="font-display font-bold text-white uppercase">
                            {selectedRace.Sprint ? 'SPRINT QUALIFYING' : 'FREE PRACTICE 2'}
                          </span>
                          <span className="tabular-nums text-graphite-300">
                            {selectedRace.SecondPractice.date} {selectedRace.SecondPractice.time || ''}
                          </span>
                        </div>
                      )}
                      {selectedRace.ThirdPractice && (
                        <div className="p-2.5 flex items-center justify-between">
                          <span className="font-display font-bold text-white uppercase">FREE PRACTICE 3</span>
                          <span className="tabular-nums text-graphite-300">
                            {selectedRace.ThirdPractice.date} {selectedRace.ThirdPractice.time || ''}
                          </span>
                        </div>
                      )}
                      {selectedRace.Sprint && (
                        <div className="p-2.5 flex items-center justify-between bg-green-950/20">
                          <span className="font-display font-bold text-[#2EDB7A] uppercase">SPRINT RACE</span>
                          <span className="tabular-nums text-[#2EDB7A]">
                            {selectedRace.Sprint.date} {selectedRace.Sprint.time || ''}
                          </span>
                        </div>
                      )}
                      {selectedRace.Qualifying && (
                        <div className="p-2.5 flex items-center justify-between">
                          <span className="font-display font-bold text-white uppercase">QUALIFYING</span>
                          <span className="tabular-nums text-graphite-300">
                            {selectedRace.Qualifying.date} {selectedRace.Qualifying.time || ''}
                          </span>
                        </div>
                      )}
                      <div className="p-2.5 flex items-center justify-between bg-rosso/10 border-l-2 border-l-rosso">
                        <span className="font-display font-bold text-white uppercase">GRAND PRIX</span>
                        <span className="tabular-nums font-bold text-white">
                          {selectedRace.date} {selectedRace.time || ''}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* External Official Link */}
                  {selectedRace.url && (
                    <div className="pt-2">
                      <a
                        href={selectedRace.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-9 border border-white/[0.08] hover:border-white/[0.24] bg-graphite-800 text-graphite-300 hover:text-white flex items-center justify-center gap-2 font-display font-bold uppercase tracking-wider transition-colors"
                      >
                        <span>OFFICIAL FIA GRAND PRIX BULLETIN</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  )}

                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  )
}

export default CalendarView
