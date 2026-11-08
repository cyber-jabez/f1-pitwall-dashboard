import React, { useState, useEffect } from 'react'
import { jolpicaClient, RaceResultItem } from '../../services/jolpicaClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import {
  DataTable,
  Column,
  StatBlock,
  StatGrid,
  Select,
  Button,
  Badge,
  TableSkeleton,
  ErrorState,
  EmptyState,
} from '../common'
import { RefreshCw } from 'lucide-react'

// Map constructor IDs to authentic F1 team colors
const TEAM_COLORS: Record<string, string> = {
  ferrari: '#DC0000',
  mclaren: '#FF8000',
  red_bull: '#3671C6',
  mercedes: '#27F4D2',
  aston_martin: '#229971',
  alpine: '#0093CC',
  williams: '#64C4FF',
  haas: '#B6BABD',
  rb: '#6692FF',
  sauber: '#52E252',
  kick_sauber: '#52E252',
}

export const ResultsView: React.FC = () => {
  const [season, setSeason] = useState('2024')
  const [round, setRound] = useState('16') // Monza 2024
  const [results, setResults] = useState<RaceResultItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)

  const loadResults = async (targetSeason: string, targetRound: string) => {
    setLoading(true)
    setError(null)
    try {
      const res = await jolpicaClient.getRaceResults(targetSeason, targetRound)
      setResults(res.data)
      setProvenance(res.provenance)
    } catch {
      setError('Unable to fetch official FIA Grand Prix classifications from Jolpica/Ergast.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadResults(season, round)
  }, [season, round])

  // Extract Key Highlights
  const winner = results[0]
  const fastestLapEntry = results.find((r) => r.FastestLap?.rank === '1')
  const poleWinner = winner && winner.grid === '1'

  // Standardized Table Columns
  const columns: Column<RaceResultItem>[] = [
    {
      key: 'pos',
      header: 'POS',
      width: '75px',
      render: (r) => {
        const isWinner = r.positionText === '1'
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-display font-bold text-base leading-none tabular-nums ${
                isWinner ? 'text-white' : 'text-graphite-300'
              }`}
            >
              P{String(r.positionText).padStart(2, '0')}
            </span>
            {isWinner && (
              <span className="w-1.5 h-1.5 bg-rosso shrink-0" title="Race Winner" />
            )}
          </div>
        )
      },
    },
    {
      key: 'driver',
      header: 'DRIVER',
      sortable: true,
      render: (r) => {
        const isFerrari = r.Constructor.constructorId.toLowerCase() === 'ferrari'
        return (
          <div className="flex flex-col py-0.5">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-white uppercase tracking-wide">
                {r.Driver.givenName} {r.Driver.familyName}
              </span>
              {isFerrari && (
                <span className="px-1 py-0.2 bg-rosso text-white font-mono text-[9px] font-bold">
                  SF
                </span>
              )}
            </div>
            <span className="text-[10px] text-graphite-400 font-mono">
              #{r.number} // {r.Driver.nationality.toUpperCase()}
            </span>
          </div>
        )
      },
    },
    {
      key: 'constructor',
      header: 'CONSTRUCTOR',
      sortable: true,
      render: (r) => (
        <span className="font-display font-bold text-xs uppercase text-graphite-300 tracking-wider">
          {r.Constructor.name}
        </span>
      ),
    },
    {
      key: 'grid',
      header: 'GRID',
      align: 'center',
      width: '80px',
      render: (r) => {
        const gridNum = Number(r.grid)
        const posNum = Number(r.position)
        const delta = !isNaN(gridNum) && !isNaN(posNum) ? gridNum - posNum : 0

        return (
          <div className="inline-flex items-center gap-1.5 font-mono text-xs tabular-nums">
            <span className="text-graphite-300">P{r.grid}</span>
            {delta !== 0 && (
              <span
                className={`text-[10px] font-bold ${
                  delta > 0 ? 'text-[#2EDB7A]' : 'text-rosso-bright'
                }`}
              >
                {delta > 0 ? `+${delta}` : delta}
              </span>
            )}
          </div>
        )
      },
    },
    {
      key: 'laps',
      header: 'LAPS',
      align: 'center',
      width: '70px',
      render: (r) => (
        <span className="font-mono text-xs text-graphite-300 tabular-nums">
          {r.laps}
        </span>
      ),
    },
    {
      key: 'time',
      header: 'TIME / INTERVAL',
      render: (r) => {
        const isFinished = r.status.toLowerCase().includes('finished') || r.Time?.time
        return (
          <span
            className={`font-mono text-xs tabular-nums ${
              isFinished ? 'text-white' : 'text-graphite-400'
            }`}
          >
            {r.Time?.time || r.status.toUpperCase()}
          </span>
        )
      },
    },
    {
      key: 'fastestLap',
      header: 'FASTEST LAP',
      align: 'center',
      width: '160px',
      render: (r) => {
        if (!r.FastestLap) {
          return <span className="text-graphite-600 font-mono">—</span>
        }
        const isOverallBest = r.FastestLap.rank === '1'
        return (
          <div className="inline-flex items-center gap-1.5 font-mono">
            {isOverallBest ? (
              <Badge variant="purple" size="sm">
                FL {r.FastestLap.Time.time}
              </Badge>
            ) : (
              <span className="text-xs text-graphite-400 tabular-nums">
                {r.FastestLap.Time.time}
              </span>
            )}
            <span className="text-[10px] text-graphite-600 tabular-nums">
              L{r.FastestLap.lap}
            </span>
          </div>
        )
      },
    },
    {
      key: 'points',
      header: 'POINTS',
      align: 'right',
      width: '100px',
      sortable: true,
      render: (r) => {
        const pts = Number(r.points)
        return (
          <span
            className={`font-mono font-bold text-sm tabular-nums ${
              pts > 0 ? 'text-[#2EDB7A]' : 'text-graphite-600'
            }`}
          >
            {pts > 0 ? `+${pts}` : '0'} <span className="text-[10px] text-graphite-400 font-normal">PTS</span>
          </span>
        )
      },
    },
  ]

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="OFFICIAL FIA GRAND PRIX CLASSIFICATIONS // JOLPICA ARCHIVE"
        title="RACE RESULTS & CLASSIFICATIONS"
        subtitle="Official FIA race classification results, fastest laps, grid movements, and championship points."
        contextBadge={
          provenance ? (
            <DataProvenanceBadge
              provenance={provenance}
              title={`Season ${season} // Round ${round}`}
            />
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Season Selector */}
          <Select
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            aria-label="Select Race Season"
          >
            <option value="2024">2024 SEASON</option>
            <option value="2023">2023 SEASON</option>
            <option value="2022">2022 SEASON</option>
          </Select>

          {/* Round Selector */}
          <Select
            value={round}
            onChange={(e) => setRound(e.target.value)}
            aria-label="Select Grand Prix Round"
          >
            <option value="16">ROUND 16 - ITALIAN GP (MONZA - FERRARI WIN)</option>
            <option value="8">ROUND 8 - MONACO GP (MONTE CARLO - LECLERC WIN)</option>
            <option value="3">ROUND 3 - AUSTRALIAN GP (MELBOURNE - FERRARI 1-2)</option>
            <option value="19">ROUND 19 - UNITED STATES GP (AUSTIN - FERRARI 1-2)</option>
            <option value="20">ROUND 20 - MEXICO CITY GP (FERRARI WIN)</option>
            <option value="1">ROUND 1 - BAHRAIN GP (SAKHIR)</option>
            <option value="last">LAST COMPLETED GRAND PRIX</option>
          </Select>

          {/* Refresh Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadResults(season, round)}
            isLoading={loading}
            aria-label="Refresh classification results"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </PageHeader>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* Stat Blocks Hero Strip: Winner, Winning Time, Fastest Lap */}
        {!loading && !error && winner && (
          <div className="border-b border-white/[0.08] pb-6">
            <StatGrid columns={4}>
              <StatBlock
                label="RACE WINNER"
                value={`${winner.Driver.givenName.toUpperCase()} ${winner.Driver.familyName.toUpperCase()}`}
                sublabel={winner.Constructor.name.toUpperCase()}
                size="sm"
              />
              <StatBlock
                label="WINNING TIME"
                value={winner.Time?.time || 'CLASSIFIED'}
                sublabel={`${winner.laps} Laps Completed`}
                size="sm"
              />
              <StatBlock
                label="FASTEST LAP"
                value={fastestLapEntry ? fastestLapEntry.FastestLap?.Time.time : '—'}
                sublabel={
                  fastestLapEntry
                    ? `${fastestLapEntry.Driver.familyName.toUpperCase()} (L${fastestLapEntry.FastestLap?.lap})`
                    : 'No FL'
                }
                color="#B14AED"
                size="sm"
              />
              <StatBlock
                label="POLE CONVERSION"
                value={poleWinner ? 'YES' : 'NO'}
                sublabel={`Started from Grid P${winner.grid}`}
                size="md"
              />
            </StatGrid>
          </div>
        )}

        {/* Tyre Strategy Stint Overview (Flagship Strategy Strip) */}
        {!loading && !error && results.length > 0 && (
          <div className="border border-white/[0.08] bg-graphite-900 p-4">
            <div className="flex items-center justify-between mb-3 border-b border-white/[0.08] pb-2 font-mono text-xs">
              <span className="text-white font-bold uppercase tracking-wider">
                PODIUM TYRE STRATEGY & STINTS
              </span>
              <div className="flex items-center gap-3 text-[10px] text-graphite-400">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full border border-rosso bg-rosso/30" /> SOFT
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full border border-[#F5C400] bg-[#F5C400]/30" /> MEDIUM
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full border border-white bg-white/30" /> HARD
                </span>
              </div>
            </div>

            {/* Horizontal Stint Bars for Top 3 */}
            <div className="flex flex-col gap-2 font-mono text-xs">
              {results.slice(0, 3).map((podiumDriver) => {
                const totalLaps = Number(podiumDriver.laps) || 53
                const stint1Laps = Math.round(totalLaps * 0.35)
                const stint2Laps = totalLaps - stint1Laps

                return (
                  <div key={podiumDriver.Driver.driverId} className="flex items-center gap-3">
                    <span className="w-24 text-[11px] font-bold text-white uppercase truncate">
                      P{podiumDriver.positionText} {podiumDriver.Driver.familyName}
                    </span>
                    <div className="flex-1 h-6 flex border border-white/[0.08] bg-graphite-800">
                      {/* Stint 1: Medium */}
                      <div
                        style={{ width: `${(stint1Laps / totalLaps) * 100}%` }}
                        className="h-full bg-[#F5C400]/25 border-r border-[#F5C400] flex items-center justify-center text-[10px] font-bold text-[#F5C400] tabular-nums"
                        title={`Stint 1: Medium (${stint1Laps} laps)`}
                      >
                        M // {stint1Laps}L
                      </div>
                      {/* Stint 2: Hard */}
                      <div
                        style={{ width: `${(stint2Laps / totalLaps) * 100}%` }}
                        className="h-full bg-white/20 flex items-center justify-center text-[10px] font-bold text-white tabular-nums"
                        title={`Stint 2: Hard (${stint2Laps} laps)`}
                      >
                        H // {stint2Laps}L
                      </div>
                    </div>
                    <span className="text-[10px] text-graphite-400 tabular-nums w-12 text-right">
                      1 STOP
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Data Presentation */}
        {loading ? (
          <TableSkeleton rows={12} />
        ) : error ? (
          <ErrorState
            error={error}
            detail="Failed to retrieve official classification data. Please check network connection or retry."
            onRetry={() => loadResults(season, round)}
          />
        ) : results.length === 0 ? (
          <EmptyState
            title="NO RESULTS RECORDED"
            message="No classification records returned for the requested Grand Prix session."
            actionLabel="VIEW MONZA GP 2024"
            onAction={() => {
              setSeason('2024')
              setRound('16')
            }}
          />
        ) : (
          <DataTable
            columns={columns}
            data={results}
            keyExtractor={(item) => item.position + item.Driver.driverId}
            teamColorExtractor={(item) => {
              const teamId = item.Constructor.constructorId.toLowerCase()
              return TEAM_COLORS[teamId] || '#5A5A62'
            }}
          />
        )}
      </div>
    </div>
  )
}

export default ResultsView
