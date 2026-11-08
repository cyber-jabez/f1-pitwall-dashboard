import React, { useState } from 'react'
import { TEAMS, Team } from '../../data/f1Data'
import { PageHeader } from '../shell/PageHeader'
import { StatBlock, StatGrid, Select } from '../common'

export const TeamsView: React.FC = () => {
  const [selectedTeam, setSelectedTeam] = useState<Team>(TEAMS[0])
  const [compareTeamA, setCompareTeamA] = useState<string>('ferrari')
  const [compareTeamB, setCompareTeamB] = useState<string>('mclaren')

  const teamA = TEAMS.find((t) => t.id === compareTeamA) || TEAMS[0]
  const teamB = TEAMS.find((t) => t.id === compareTeamB) || TEAMS[1]

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="WORLD CONSTRUCTORS CHAMPIONSHIP // 10 ENTRANTS"
        title="CONSTRUCTORS & TEAMS"
        subtitle="Chassis engineering, power units, factory headquarters, and constructor championship records."
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        
        {/* Selected Team Hero Profile */}
        <div className="border border-white/[0.08] bg-graphite-900 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-white/[0.08]">
            <div className="flex items-start gap-4">
              {/* 3px Team Identification Bar */}
              <div
                className="w-1.5 h-16 shrink-0"
                style={{ backgroundColor: selectedTeam.color }}
              />
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-graphite-400">
                    BASE: {selectedTeam.base}
                  </span>
                  <span className="text-graphite-600">//</span>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                    PU: {selectedTeam.powerUnit}
                  </span>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl text-white uppercase tracking-tight leading-none">
                  {selectedTeam.name}
                </h2>
              </div>
            </div>

            {/* Team Technical Personnel */}
            <div className="flex items-center gap-4 font-mono text-xs text-graphite-400">
              <div className="p-2 border border-white/[0.08] bg-graphite-800">
                <span className="block text-[10px] text-graphite-400 uppercase">TEAM PRINCIPAL</span>
                <span className="font-bold text-white text-sm">{selectedTeam.principal}</span>
              </div>
              <div className="p-2 border border-white/[0.08] bg-graphite-800">
                <span className="block text-[10px] text-graphite-400 uppercase">FACTORY HEADQUARTERS</span>
                <span className="font-bold text-white text-sm">{selectedTeam.base}</span>
              </div>
            </div>
          </div>

          {/* Constructor Stat Blocks */}
          <div className="py-6 border-b border-white/[0.08]">
            <StatGrid columns={4}>
              <StatBlock
                label="CONSTRUCTORS TITLES"
                value={selectedTeam.championships}
                sublabel="World Championships"
                size="md"
              />
              <StatBlock
                label="GRAND PRIX WINS"
                value={selectedTeam.wins}
                sublabel="Race Victories"
                size="md"
              />
              <StatBlock
                label="PODIUM FINISHES"
                value={selectedTeam.podiums}
                sublabel="Total Podiums"
                size="md"
              />
              <StatBlock
                label="SEASON POINTS"
                value={selectedTeam.seasonPoints}
                sublabel="Current Championship Points"
                size="md"
              />
            </StatGrid>
          </div>

          {/* Team Overview Description */}
          <div className="pt-6 max-w-3xl">
            <span className="text-[10px] font-mono font-bold text-graphite-400 uppercase tracking-wider block mb-2">
              CONSTRUCTOR DOSSIER & HERITAGE
            </span>
            <p className="font-sans text-sm text-graphite-200 leading-relaxed">
              {selectedTeam.description}
            </p>
          </div>
        </div>

        {/* 10-Constructor Grid */}
        <div>
          <div className="mb-3 font-mono text-xs flex items-center justify-between border-b border-white/[0.08] pb-2">
            <span className="text-white font-bold uppercase tracking-wider">
              OFFICIAL 2026 CONSTRUCTORS GRID (10 TEAMS)
            </span>
            <span className="text-graphite-400">CLICK ANY TEAM TO INSPECT DOSSIER</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {TEAMS.map((team) => {
              const isSelected = selectedTeam.id === team.id
              const isFerrari = team.id === 'ferrari'

              return (
                <div
                  key={team.id}
                  onClick={() => setSelectedTeam(team)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedTeam(team)
                  }}
                  className={`group relative p-4 border cursor-pointer transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:bg-graphite-800 ${
                    isSelected
                      ? 'border-rosso bg-graphite-800'
                      : 'border-white/[0.08] bg-graphite-900 hover:border-white/[0.24] hover:bg-graphite-800/60'
                  }`}
                >
                  {/* Active Indicator & Team Color Bar */}
                  <span
                    className="absolute left-0 top-0 bottom-0 w-[3px]"
                    style={{ backgroundColor: team.color }}
                  />

                  <div>
                    <div className="flex justify-between items-start mb-2 font-mono">
                      <span className="text-[10px] text-graphite-400 uppercase">
                        {team.base}
                      </span>
                      <span className="text-[10px] font-bold text-graphite-300 uppercase">
                        {team.powerUnit}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-lg text-white uppercase leading-snug mb-1">
                      {team.name}
                    </h3>
                    <p className="font-sans text-xs text-graphite-400 line-clamp-2 leading-relaxed mb-4">
                      {team.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-center pt-3 border-t border-white/[0.05] text-xs">
                    <div>
                      <span className="text-[9px] text-graphite-400 block uppercase">TITLES</span>
                      <span className="font-bold text-white tabular-nums">{team.championships}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-graphite-400 block uppercase">WINS</span>
                      <span className="font-bold text-white tabular-nums">{team.wins}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-graphite-400 block uppercase">POINTS</span>
                      <span className="font-bold text-white tabular-nums">{team.seasonPoints}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Head-to-Head Constructor Comparator */}
        <div className="border border-white/[0.08] bg-graphite-900 p-6">
          <div className="mb-4 pb-3 border-b border-white/[0.08]">
            <h3 className="font-display font-bold text-xl text-white uppercase tracking-wider">
              HEAD-TO-HEAD CONSTRUCTOR COMPARATOR
            </h3>
            <p className="text-xs text-graphite-400 font-sans mt-0.5">
              Direct technical and historical performance comparison between two Formula 1 constructors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Select
              label="SELECT CONSTRUCTOR 1"
              value={compareTeamA}
              onChange={(e) => setCompareTeamA(e.target.value)}
            >
              {TEAMS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name.toUpperCase()}
                </option>
              ))}
            </Select>

            <Select
              label="SELECT CONSTRUCTOR 2"
              value={compareTeamB}
              onChange={(e) => setCompareTeamB(e.target.value)}
            >
              {TEAMS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name.toUpperCase()}
                </option>
              ))}
            </Select>
          </div>

          {/* Comparison Table */}
          <div className="border border-white/[0.08] divide-y divide-white/[0.05] font-mono text-xs">
            {/* Table Header */}
            <div className="grid grid-cols-3 p-3 bg-graphite-800 text-center font-bold">
              <div className="font-display text-sm text-rosso uppercase">
                {teamA.name}
              </div>
              <div className="text-[10px] text-graphite-400 uppercase self-center">METRIC</div>
              <div className="font-display text-sm text-white uppercase">
                {teamB.name}
              </div>
            </div>

            {/* Metric Rows */}
            {[
              { label: 'WORLD CHAMPIONSHIPS', valA: teamA.championships, valB: teamB.championships, isNumeric: true },
              { label: 'GRAND PRIX WINS', valA: teamA.wins, valB: teamB.wins, isNumeric: true },
              { label: 'PODIUM FINISHES', valA: teamA.podiums, valB: teamB.podiums, isNumeric: true },
              { label: 'SEASON POINTS', valA: teamA.seasonPoints, valB: teamB.seasonPoints, isNumeric: true },
              { label: 'POWER UNIT', valA: teamA.powerUnit, valB: teamB.powerUnit, isNumeric: false },
              { label: 'TEAM PRINCIPAL', valA: teamA.principal, valB: teamB.principal, isNumeric: false },
            ].map((row, idx) => {
              const aWins = row.isNumeric && Number(row.valA) > Number(row.valB)
              const bWins = row.isNumeric && Number(row.valB) > Number(row.valA)

              return (
                <div key={idx} className="grid grid-cols-3 p-3 text-center items-center hover:bg-graphite-800/40 transition-colors">
                  <span className={`font-bold tabular-nums ${aWins ? 'text-white' : 'text-graphite-400'}`}>
                    {row.valA} {aWins && '▲'}
                  </span>
                  <span className="text-[10px] text-graphite-400 uppercase font-mono">
                    {row.label}
                  </span>
                  <span className={`font-bold tabular-nums ${bWins ? 'text-white' : 'text-graphite-400'}`}>
                    {bWins && '▲'} {row.valB}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}

export default TeamsView
