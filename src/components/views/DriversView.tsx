import React, { useState } from 'react'
import { DRIVERS, Driver } from '../../data/f1Data'
import { PageHeader } from '../shell/PageHeader'
import { StatBlock, StatGrid, Select } from '../common'

export const DriversView: React.FC = () => {
  const [selectedDriver, setSelectedDriver] = useState<Driver>(DRIVERS[0])
  const [compareAId, setCompareAId] = useState<string>('charles-leclerc')
  const [compareBId, setCompareBId] = useState<string>('lewis-hamilton')

  const driverA = DRIVERS.find((d) => d.id === compareAId) || DRIVERS[0]
  const driverB = DRIVERS.find((d) => d.id === compareBId) || DRIVERS[1]

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="WORLD DRIVERS CHAMPIONSHIP ARCHIVE // 20 PILOTS"
        title="DRIVERS ROSTER & PROFILES"
        subtitle="Official Formula 1 driver statistics, career achievements, and head-to-head performance comparisons."
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10">
        
        {/* Selected Driver Hero Editorial Profile */}
        <div className="border border-white/[0.08] bg-graphite-900 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-white/[0.08]">
            <div className="flex items-start gap-4">
              {/* Permanent Driver Number in Rosso */}
              <span className="font-display font-bold text-4xl sm:text-5xl text-rosso tabular-nums leading-none">
                #{selectedDriver.number}
              </span>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-graphite-400">
                    {selectedDriver.nationality.toUpperCase()}
                  </span>
                  <span className="text-graphite-600">//</span>
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-white">
                    {selectedDriver.team}
                  </span>
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl text-white uppercase tracking-tight leading-none">
                  {selectedDriver.name}
                </h2>
              </div>
            </div>

            {/* Quick Pilot Metadata */}
            <div className="flex items-center gap-4 font-mono text-xs text-graphite-400">
              <div className="p-2 border border-white/[0.08] bg-graphite-800">
                <span className="block text-[10px] text-graphite-400 uppercase">DRIVER CODE</span>
                <span className="font-bold text-white text-sm">[{selectedDriver.code}]</span>
              </div>
              <div className="p-2 border border-white/[0.08] bg-graphite-800">
                <span className="block text-[10px] text-graphite-400 uppercase">AGE</span>
                <span className="font-bold text-white text-sm">{selectedDriver.age} YRS</span>
              </div>
            </div>
          </div>

          {/* Pilot Stat Blocks */}
          <div className="py-6 border-b border-white/[0.08]">
            <StatGrid columns={5}>
              <StatBlock
                label="WORLD TITLES"
                value={selectedDriver.championships}
                sublabel="Championships"
                size="md"
              />
              <StatBlock
                label="GRAND PRIX WINS"
                value={selectedDriver.wins}
                sublabel="Victories"
                size="md"
              />
              <StatBlock
                label="POLE POSITIONS"
                value={selectedDriver.poles}
                sublabel="Poles"
                size="md"
              />
              <StatBlock
                label="PODIUMS"
                value={selectedDriver.podiums}
                sublabel="Podium Finishes"
                size="md"
              />
              <StatBlock
                label="CAREER POINTS"
                value={selectedDriver.careerPoints}
                sublabel="Total F1 Points"
                size="md"
              />
            </StatGrid>
          </div>

          {/* Driver Bio (Editorial Measure) */}
          <div className="pt-6 max-w-3xl">
            <span className="text-[10px] font-mono font-bold text-graphite-400 uppercase tracking-wider block mb-2">
              CAREER PROFILE & OVERVIEW
            </span>
            <p className="font-sans text-sm text-graphite-200 leading-relaxed">
              {selectedDriver.bio}
            </p>
          </div>
        </div>

        {/* 20-Driver Roster Grid (Tabular Cards) */}
        <div>
          <div className="mb-3 font-mono text-xs flex items-center justify-between border-b border-white/[0.08] pb-2">
            <span className="text-white font-bold uppercase tracking-wider">
              OFFICIAL 2026 DRIVER GRID (20 PILOTS)
            </span>
            <span className="text-graphite-400">CLICK ANY DRIVER TO INSPECT DOSSIER</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {DRIVERS.map((driver) => {
              const isSelected = selectedDriver.id === driver.id
              const isFerrari = driver.teamId === 'ferrari'

              return (
                <div
                  key={driver.id}
                  onClick={() => setSelectedDriver(driver)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedDriver(driver)
                  }}
                  className={`group relative p-3.5 border cursor-pointer transition-colors duration-150 flex flex-col justify-between focus-visible:outline-none focus-visible:bg-graphite-800 ${
                    isSelected
                      ? 'border-rosso bg-graphite-800'
                      : 'border-white/[0.08] bg-graphite-900 hover:border-white/[0.24] hover:bg-graphite-800/60'
                  }`}
                >
                  {/* Active Marker */}
                  <span
                    className={`absolute left-0 top-0 bottom-0 w-[2px] transition-opacity ${
                      isSelected ? 'bg-rosso opacity-100' : 'bg-rosso opacity-0 group-hover:opacity-100'
                    }`}
                  />

                  <div>
                    <div className="flex justify-between items-start mb-1.5 font-mono">
                      <span className="font-display font-bold text-base text-rosso tabular-nums">
                        #{driver.number}
                      </span>
                      <span className="text-[10px] text-graphite-400 font-bold uppercase">
                        {driver.nationality}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-base text-white uppercase leading-snug">
                      {driver.name}
                    </h3>
                    <span className="font-mono text-[11px] text-graphite-400 block mb-3 uppercase">
                      {driver.team}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 font-mono text-center pt-2.5 border-t border-white/[0.05] text-xs">
                    <div>
                      <span className="text-[9px] text-graphite-400 block uppercase">WINS</span>
                      <span className="font-bold text-white tabular-nums">{driver.wins}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-graphite-400 block uppercase">PODIUMS</span>
                      <span className="font-bold text-white tabular-nums">{driver.podiums}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-graphite-400 block uppercase">POINTS</span>
                      <span className="font-bold text-white tabular-nums">{driver.seasonPoints}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Head-to-Head Driver Comparator */}
        <div className="border border-white/[0.08] bg-graphite-900 p-6">
          <div className="mb-4 pb-3 border-b border-white/[0.08]">
            <h3 className="font-display font-bold text-xl text-white uppercase tracking-wider">
              HEAD-TO-HEAD DRIVER COMPARATOR
            </h3>
            <p className="text-xs text-graphite-400 font-sans mt-0.5">
              Direct statistical telemetry comparison between two Formula 1 pilots.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <Select
              label="SELECT DRIVER A"
              value={compareAId}
              onChange={(e) => setCompareAId(e.target.value)}
            >
              {DRIVERS.map((d) => (
                <option key={d.id} value={d.id}>
                  #{d.number} {d.name.toUpperCase()} ({d.team.toUpperCase()})
                </option>
              ))}
            </Select>

            <Select
              label="SELECT DRIVER B"
              value={compareBId}
              onChange={(e) => setCompareBId(e.target.value)}
            >
              {DRIVERS.map((d) => (
                <option key={d.id} value={d.id}>
                  #{d.number} {d.name.toUpperCase()} ({d.team.toUpperCase()})
                </option>
              ))}
            </Select>
          </div>

          {/* Comparison Table */}
          <div className="border border-white/[0.08] divide-y divide-white/[0.05] font-mono text-xs">
            {/* Table Header */}
            <div className="grid grid-cols-3 p-3 bg-graphite-800 text-center font-bold">
              <div className="font-display text-sm text-rosso uppercase">
                #{driverA.number} {driverA.name}
              </div>
              <div className="text-[10px] text-graphite-400 uppercase self-center">METRIC</div>
              <div className="font-display text-sm text-white uppercase">
                #{driverB.number} {driverB.name}
              </div>
            </div>

            {/* Metric Rows */}
            {[
              { label: 'WORLD CHAMPIONSHIPS', valA: driverA.championships, valB: driverB.championships },
              { label: 'GRAND PRIX WINS', valA: driverA.wins, valB: driverB.wins },
              { label: 'POLE POSITIONS', valA: driverA.poles, valB: driverB.poles },
              { label: 'PODIUM FINISHES', valA: driverA.podiums, valB: driverB.podiums },
              { label: 'FASTEST LAPS', valA: driverA.fastestLaps, valB: driverB.fastestLaps },
              { label: 'CAREER POINTS', valA: driverA.careerPoints, valB: driverB.careerPoints },
            ].map((row, idx) => {
              const a = Number(row.valA)
              const b = Number(row.valB)
              const aWins = a > b
              const bWins = b > a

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

export default DriversView
