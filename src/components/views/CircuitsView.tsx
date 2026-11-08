import React, { useState } from 'react'
import { GRAND_PRIX_CALENDAR, GrandPrix } from '../../data/f1Data'
import { PageHeader } from '../shell/PageHeader'
import { StatBlock, StatGrid, Badge } from '../common'
import { MapPin, ChevronRight, Trophy } from 'lucide-react'

export const CircuitsView: React.FC = () => {
  const [selectedCircuit, setSelectedCircuit] = useState<GrandPrix>(GRAND_PRIX_CALENDAR[0])

  return (
    <div className="min-h-screen bg-ink text-graphite-200 py-6">
      {/* Standard Page Header */}
      <PageHeader
        eyebrow="CIRCUIT DATABASE // 24 GLOBAL RACING SANCTUARIES"
        title="FORMULA 1 CIRCUITS ATLAS"
        subtitle="Track geometries, technical corner profiles, DRS detection sectors, and official all-time lap records."
      />

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left: Circuit Directory List (5 cols) */}
          <div className="lg:col-span-5 flex flex-col divide-y divide-white/[0.05] border-t border-b border-white/[0.08] max-h-[820px] overflow-y-auto pr-1">
            {GRAND_PRIX_CALENDAR.map((gp, idx) => {
              const isSelected = selectedCircuit.id === gp.id

              return (
                <div
                  key={gp.id}
                  onClick={() => setSelectedCircuit(gp)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedCircuit(gp)
                  }}
                  className={`group relative p-3 sm:px-4 cursor-pointer transition-colors duration-150 flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:bg-graphite-800 ${
                    isSelected
                      ? 'bg-graphite-800'
                      : 'hover:bg-graphite-900'
                  }`}
                >
                  {/* Left Red Marker on Active */}
                  <span
                    className={`absolute left-0 top-0 bottom-0 w-[2px] transition-opacity ${
                      isSelected ? 'bg-rosso opacity-100' : 'bg-rosso opacity-0 group-hover:opacity-100'
                    }`}
                  />

                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="font-display font-bold text-lg sm:text-xl text-graphite-400 w-7 shrink-0 tabular-nums leading-none">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="flex flex-col min-w-0">
                      <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-graphite-400 truncate">
                        {gp.country}
                      </span>
                      <h3 className="font-display font-bold text-base text-white uppercase tracking-wide truncate">
                        {gp.circuitName}
                      </h3>
                      <span className="text-[11px] font-mono text-graphite-400 truncate">
                        {gp.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                    <div className="text-right hidden sm:block">
                      <span className="text-white font-bold tabular-nums">{gp.circuitLengthKm} KM</span>
                      <span className="text-[10px] text-graphite-400 block uppercase tabular-nums">
                        {gp.turns} TURNS
                      </span>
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

          {/* Right: Selected Circuit Hero & Engineering Specs (7 cols) */}
          <div className="lg:col-span-7 sticky top-20 flex flex-col gap-6">
            <div className="border border-white/[0.08] bg-graphite-900 p-6 sm:p-8 flex flex-col gap-6 select-none">
              
              {/* Circuit Header */}
              <div className="border-b border-white/[0.08] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5 font-mono text-xs">
                    <MapPin className="w-3.5 h-3.5 text-rosso" />
                    <span className="font-bold text-graphite-300 uppercase tracking-wider">
                      {selectedCircuit.city}, {selectedCircuit.country.toUpperCase()}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl text-white uppercase tracking-tight leading-none">
                    {selectedCircuit.circuitName}
                  </h2>
                  <span className="font-mono text-xs text-graphite-400 font-bold uppercase block mt-1">
                    {selectedCircuit.name}
                  </span>
                </div>

                <Badge variant="rosso" size="md">
                  ROUND {String(GRAND_PRIX_CALENDAR.findIndex((c) => c.id === selectedCircuit.id) + 1).padStart(2, '0')}
                </Badge>
              </div>

              {/* Circuit Track Geometry Visualizer: Flat 2px Line Drawing */}
              <div className="w-full aspect-[2.4/1] bg-black border border-white/[0.08] p-6 flex items-center justify-center relative">
                <svg viewBox="0 0 600 220" className="w-full h-full max-h-56">
                  {/* Clean 2px engineered track line */}
                  <path
                    d="M 60 160 L 260 160 Q 280 160 290 145 L 340 70 Q 355 50 380 50 L 510 50 Q 560 50 560 100 Q 560 150 510 150 L 410 150 L 370 120 L 330 150 L 120 150 Q 70 150 60 160 Z"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                  {/* Start / Finish Hairline Indicator */}
                  <line x1="60" y1="145" x2="60" y2="175" stroke="#DC0000" strokeWidth="2.5" />
                  <text x="70" y="180" fill="#DC0000" fontSize="10" fontFamily="IBM Plex Mono" fontWeight="bold">
                    START / FINISH
                  </text>
                </svg>

                <div className="absolute bottom-2.5 right-3 text-[10px] font-mono text-graphite-600 uppercase">
                  FIA 2D SPLINE GEOMETRY // 2PX LINE DRAWING
                </div>
              </div>

              {/* Stat Blocks Grid */}
              <div className="py-2 border-b border-white/[0.08]">
                <StatGrid columns={4}>
                  <StatBlock
                    label="CIRCUIT LENGTH"
                    value={`${selectedCircuit.circuitLengthKm} KM`}
                    sublabel="Single Lap Distance"
                    size="sm"
                  />
                  <StatBlock
                    label="TOTAL CORNERS"
                    value={selectedCircuit.turns}
                    sublabel="Apex Count"
                    size="sm"
                  />
                  <StatBlock
                    label="DRS ACTIVATION"
                    value={`${selectedCircuit.drsZones} ZONES`}
                    sublabel="Detection Sectors"
                    size="sm"
                  />
                  <StatBlock
                    label="RACE DISTANCE"
                    value={`${selectedCircuit.raceDistanceKm} KM`}
                    sublabel="Grand Prix Length"
                    size="sm"
                  />
                </StatGrid>
              </div>

              {/* Lap Record Highlight */}
              <div className="border border-white/[0.08] bg-graphite-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-3.5 h-3.5 text-rosso" />
                    <span className="text-[10px] font-bold text-graphite-400 uppercase tracking-wider">
                      ALL-TIME OFFICIAL LAP RECORD
                    </span>
                  </div>
                  <span className="font-display font-bold text-base text-white uppercase block">
                    {selectedCircuit.lapRecord.driver}
                  </span>
                  <span className="text-[11px] text-graphite-400">
                    {selectedCircuit.lapRecord.year} // FORMULA 1 GRAND PRIX
                  </span>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[10px] text-graphite-400 block uppercase">LAP TIME</span>
                  <span className="font-mono font-bold text-2xl text-white tabular-nums">
                    {selectedCircuit.lapRecord.time}
                  </span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default CircuitsView
