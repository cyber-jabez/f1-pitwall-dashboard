import React, { useState, useEffect } from 'react'
import { jolpicaClient, DriverStanding, ConstructorStanding } from '../../services/jolpicaClient'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import type { ProvenanceMetadata } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import {
  DataTable,
  Column,
  StatBlock,
  StatGrid,
  SegmentedControl,
  Select,
  Button,
  TableSkeleton,
  ErrorState,
  EmptyState,
} from '../common'
import { RefreshCw, ExternalLink } from 'lucide-react'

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

export const StandingsView: React.FC = () => {
  const [tab, setTab] = useState<'drivers' | 'constructors'>('drivers')
  const [selectedSeason, setSelectedSeason] = useState('current')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [driverStandings, setDriverStandings] = useState<DriverStanding[]>([])
  const [constructorStandings, setConstructorStandings] = useState<ConstructorStanding[]>([])
  const [provenance, setProvenance] = useState<ProvenanceMetadata | null>(null)

  const loadStandings = async (season: string) => {
    setLoading(true)
    setError(null)
    try {
      if (tab === 'drivers') {
        const res = await jolpicaClient.getDriverStandings(season)
        setDriverStandings(res.data)
        setProvenance(res.provenance)
      } else {
        const res = await jolpicaClient.getConstructorStandings(season)
        setConstructorStandings(res.data)
        setProvenance(res.provenance)
      }
    } catch {
      setError('Unable to fetch live standings from Jolpica/Ergast API.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStandings(selectedSeason)
  }, [tab, selectedSeason])

  // Stat calculation for hero metric bar
  const leaderDriver = driverStandings[0]
  const p2Driver = driverStandings[1]
  const leaderGap =
    leaderDriver && p2Driver
      ? Number(leaderDriver.points) - Number(p2Driver.points)
      : 0

  const leaderConstructor = constructorStandings[0]
  const p2Constructor = constructorStandings[1]
  const constructorGap =
    leaderConstructor && p2Constructor
      ? Number(leaderConstructor.points) - Number(p2Constructor.points)
      : 0

  // Driver Table Columns
  const driverColumns: Column<DriverStanding>[] = [
    {
      key: 'pos',
      header: 'POS',
      width: '70px',
      render: (ds) => {
        const isP1 = ds.position === '1'
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-display font-bold text-base leading-none tabular-nums ${
                isP1 ? 'text-white' : 'text-graphite-300'
              }`}
            >
              P{String(ds.position).padStart(2, '0')}
            </span>
            {isP1 && (
              <span className="w-1.5 h-1.5 bg-rosso shrink-0" title="Championship Leader" />
            )}
          </div>
        )
      },
    },
    {
      key: 'driver',
      header: 'DRIVER',
      sortable: true,
      render: (ds) => {
        const num = ds.Driver.permanentNumber
        const code = ds.Driver.code
        const isFerrari = ds.Constructors.some(
          (c) => c.constructorId.toLowerCase() === 'ferrari'
        )

        return (
          <div className="flex flex-col py-0.5">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm text-white uppercase tracking-wide">
                {ds.Driver.givenName} {ds.Driver.familyName}
              </span>
              {isFerrari && (
                <span className="px-1 py-0.2 bg-rosso text-white font-mono text-[9px] font-bold">
                  SF
                </span>
              )}
            </div>
            <span className="text-[10px] text-graphite-400 font-mono">
              {code ? `[${code}] ` : ''}#{num || '—'} // {ds.Driver.nationality.toUpperCase()}
            </span>
          </div>
        )
      },
    },
    {
      key: 'constructor',
      header: 'CONSTRUCTOR',
      sortable: true,
      render: (ds) => (
        <span className="font-display font-bold text-xs uppercase text-graphite-300 tracking-wider">
          {ds.Constructors.map((c) => c.name).join(' / ')}
        </span>
      ),
    },
    {
      key: 'gap',
      header: 'GAP',
      align: 'right',
      render: (ds) => {
        if (!leaderDriver) return '—'
        const gap = Number(leaderDriver.points) - Number(ds.points)
        return (
          <span className="font-mono text-xs tabular-nums text-graphite-400">
            {gap === 0 ? 'LEADER' : `-${gap} PTS`}
          </span>
        )
      },
    },
    {
      key: 'wins',
      header: 'WINS',
      align: 'center',
      width: '80px',
      render: (ds) => (
        <span
          className={`font-mono font-bold text-xs tabular-nums ${
            Number(ds.wins) > 0 ? 'text-white' : 'text-graphite-400'
          }`}
        >
          {ds.wins}
        </span>
      ),
    },
    {
      key: 'points',
      header: 'POINTS',
      align: 'right',
      width: '110px',
      sortable: true,
      render: (ds) => (
        <span className="font-mono font-bold text-sm text-white tabular-nums">
          {ds.points} <span className="text-[10px] text-graphite-400 font-normal">PTS</span>
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: '60px',
      render: (ds) =>
        ds.Driver.url ? (
          <a
            href={ds.Driver.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-graphite-400 hover:text-white transition-colors"
            title="FIA Career Profile"
          >
            <ExternalLink className="w-3.5 h-3.5 ml-auto" />
          </a>
        ) : null,
    },
  ]

  // Constructor Table Columns
  const constructorColumns: Column<ConstructorStanding>[] = [
    {
      key: 'pos',
      header: 'POS',
      width: '70px',
      render: (cs) => {
        const isP1 = cs.position === '1'
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-display font-bold text-base leading-none tabular-nums ${
                isP1 ? 'text-white' : 'text-graphite-300'
              }`}
            >
              P{String(cs.position).padStart(2, '0')}
            </span>
            {isP1 && (
              <span className="w-1.5 h-1.5 bg-rosso shrink-0" title="Constructors Championship Leader" />
            )}
          </div>
        )
      },
    },
    {
      key: 'constructor',
      header: 'CONSTRUCTOR',
      sortable: true,
      render: (cs) => (
        <div className="flex flex-col py-0.5">
          <span className="font-display font-bold text-sm text-white uppercase tracking-wide">
            {cs.Constructor.name}
          </span>
          <span className="text-[10px] text-graphite-400 font-mono uppercase">
            {cs.Constructor.nationality}
          </span>
        </div>
      ),
    },
    {
      key: 'gap',
      header: 'GAP',
      align: 'right',
      render: (cs) => {
        if (!leaderConstructor) return '—'
        const gap = Number(leaderConstructor.points) - Number(cs.points)
        return (
          <span className="font-mono text-xs tabular-nums text-graphite-400">
            {gap === 0 ? 'LEADER' : `-${gap} PTS`}
          </span>
        )
      },
    },
    {
      key: 'wins',
      header: 'WINS',
      align: 'center',
      width: '80px',
      render: (cs) => (
        <span
          className={`font-mono font-bold text-xs tabular-nums ${
            Number(cs.wins) > 0 ? 'text-white' : 'text-graphite-400'
          }`}
        >
          {cs.wins}
        </span>
      ),
    },
    {
      key: 'points',
      header: 'POINTS',
      align: 'right',
      width: '110px',
      sortable: true,
      render: (cs) => (
        <span className="font-mono font-bold text-sm text-white tabular-nums">
          {cs.points} <span className="text-[10px] text-graphite-400 font-normal">PTS</span>
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: '60px',
      render: (cs) =>
        cs.Constructor.url ? (
          <a
            href={cs.Constructor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-graphite-400 hover:text-white transition-colors"
            title="Constructor Technical Record"
          >
            <ExternalLink className="w-3.5 h-3.5 ml-auto" />
          </a>
        ) : null,
    },
  ]

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6">
      {/* Standard Page Header Pattern */}
      <PageHeader
        eyebrow="FIA WORLD CHAMPIONSHIP // JOLPICA ERGAST LIVE API"
        title="CHAMPIONSHIP STANDINGS"
        subtitle="Official Drivers and Constructors World Championship points standings with gap-to-leader telemetry."
        contextBadge={
          provenance ? (
            <DataProvenanceBadge
              provenance={provenance}
              title={`Season ${selectedSeason.toUpperCase()}`}
            />
          ) : undefined
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          {/* Season Selector */}
          <Select
            value={selectedSeason}
            onChange={(e) => setSelectedSeason(e.target.value)}
            aria-label="Select Championship Season"
          >
            <option value="current">CURRENT SEASON (OFFICIAL FIA)</option>
            <option value="2024">2024 SEASON (FERRARI MONZA / MONACO WINS)</option>
            <option value="2023">2023 SEASON (LE MANS 499P CENTENARY)</option>
            <option value="2022">2022 SEASON (F1-75 RESURGENCE)</option>
            <option value="2008">2008 SEASON (FERRARI 16TH WCC TITLE)</option>
            <option value="2007">2007 SEASON (KIMI RÄIKKÖNEN WDC)</option>
            <option value="2004">2004 SEASON (MICHAEL SCHUMACHER F2004)</option>
          </Select>

          {/* Standings Category Segmented Control */}
          <SegmentedControl
            options={[
              { value: 'drivers', label: 'DRIVERS' },
              { value: 'constructors', label: 'CONSTRUCTORS' },
            ]}
            value={tab}
            onChange={(v) => setTab(v as 'drivers' | 'constructors')}
          />

          {/* Refresh Button */}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadStandings(selectedSeason)}
            isLoading={loading}
            aria-label="Refresh live standings"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </Button>
        </div>
      </PageHeader>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8">
        {/* Stat Blocks Hero Strip: Leader, Margin, and Field Context */}
        {!loading && !error && (
          <div className="border-b border-white/[0.08] pb-6">
            {tab === 'drivers' && leaderDriver ? (
              <StatGrid columns={4}>
                <StatBlock
                  label="CHAMPIONSHIP LEADER"
                  value={`${leaderDriver.Driver.givenName.toUpperCase()} ${leaderDriver.Driver.familyName.toUpperCase()}`}
                  sublabel={leaderDriver.Constructors[0]?.name.toUpperCase()}
                  size="sm"
                />
                <StatBlock
                  label="TOTAL POINTS"
                  value={leaderDriver.points}
                  sublabel="Points Scored"
                  size="md"
                />
                <StatBlock
                  label="GAP TO P2"
                  value={leaderGap > 0 ? `+${leaderGap}` : 'LEVEL'}
                  sublabel={p2Driver ? `P2: ${p2Driver.Driver.familyName.toUpperCase()}` : ''}
                  size="md"
                />
                <StatBlock
                  label="CLASSIFIED DRIVERS"
                  value={driverStandings.length}
                  sublabel="Total Ranked Entrants"
                  size="md"
                />
              </StatGrid>
            ) : tab === 'constructors' && leaderConstructor ? (
              <StatGrid columns={4}>
                <StatBlock
                  label="CONSTRUCTOR LEADER"
                  value={leaderConstructor.Constructor.name.toUpperCase()}
                  sublabel={leaderConstructor.Constructor.nationality.toUpperCase()}
                  size="sm"
                />
                <StatBlock
                  label="TOTAL POINTS"
                  value={leaderConstructor.points}
                  sublabel="Points Scored"
                  size="md"
                />
                <StatBlock
                  label="GAP TO P2"
                  value={constructorGap > 0 ? `+${constructorGap}` : 'LEVEL'}
                  sublabel={p2Constructor ? `P2: ${p2Constructor.Constructor.name.toUpperCase()}` : ''}
                  size="md"
                />
                <StatBlock
                  label="CLASSIFIED CONSTRUCTORS"
                  value={constructorStandings.length}
                  sublabel="Total Ranked Teams"
                  size="md"
                />
              </StatGrid>
            ) : null}
          </div>
        )}

        {/* Data Presentation */}
        {loading ? (
          <TableSkeleton rows={12} />
        ) : error ? (
          <ErrorState
            error={error}
            detail="Failed to query official FIA Ergast standings cluster. Check network or retry."
            onRetry={() => loadStandings(selectedSeason)}
          />
        ) : tab === 'drivers' ? (
          driverStandings.length === 0 ? (
            <EmptyState
              title="NO DRIVER STANDINGS"
              message="No driver classification records returned for the requested season."
              actionLabel="QUERY CURRENT SEASON"
              onAction={() => setSelectedSeason('current')}
            />
          ) : (
            <DataTable
              columns={driverColumns}
              data={driverStandings}
              keyExtractor={(item) => item.Driver.driverId}
              teamColorExtractor={(item) => {
                const teamId = item.Constructors[0]?.constructorId.toLowerCase() || ''
                return TEAM_COLORS[teamId] || '#5A5A62'
              }}
            />
          )
        ) : constructorStandings.length === 0 ? (
          <EmptyState
            title="NO CONSTRUCTOR STANDINGS"
            message="No constructor classification records returned for the requested season."
            actionLabel="QUERY CURRENT SEASON"
            onAction={() => setSelectedSeason('current')}
          />
        ) : (
          <DataTable
            columns={constructorColumns}
            data={constructorStandings}
            keyExtractor={(item) => item.Constructor.constructorId}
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

export default StandingsView
