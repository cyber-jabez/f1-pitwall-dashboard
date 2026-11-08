import React, { useState } from 'react'
import { PageHeader } from '../shell/PageHeader'
import { Trophy, Award } from 'lucide-react'

export const HistoryView: React.FC = () => {
  const [selectedDecade, setSelectedDecade] = useState('2000s')

  const champions = [
    { year: 2024, driver: 'Max Verstappen', team: 'Red Bull Racing' },
    { year: 2023, driver: 'Max Verstappen', team: 'Red Bull Racing' },
    { year: 2022, driver: 'Max Verstappen', team: 'Red Bull Racing' },
    { year: 2021, driver: 'Max Verstappen', team: 'Red Bull Racing' },
    { year: 2020, driver: 'Lewis Hamilton', team: 'Mercedes-AMG' },
    { year: 2019, driver: 'Lewis Hamilton', team: 'Mercedes-AMG' },
    { year: 2018, driver: 'Lewis Hamilton', team: 'Mercedes-AMG' },
    { year: 2017, driver: 'Lewis Hamilton', team: 'Mercedes-AMG' },
    { year: 2007, driver: 'Kimi Räikkönen', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 2004, driver: 'Michael Schumacher', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 2003, driver: 'Michael Schumacher', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 2002, driver: 'Michael Schumacher', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 2001, driver: 'Michael Schumacher', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 2000, driver: 'Michael Schumacher', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1979, driver: 'Jody Scheckter', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1977, driver: 'Niki Lauda', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1975, driver: 'Niki Lauda', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1964, driver: 'John Surtees', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1961, driver: 'Phil Hill', driverNationality: 'USA', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1958, driver: 'Mike Hawthorn', team: 'Scuderia Ferrari', isFerrari: true },
    { year: 1956, driver: 'Juan Manuel Fangio', team: 'Ferrari', isFerrari: true },
    { year: 1953, driver: 'Alberto Ascari', team: 'Ferrari', isFerrari: true },
    { year: 1952, driver: 'Alberto Ascari', team: 'Ferrari', isFerrari: true },
  ]

  const records = [
    { title: 'MOST CONSTRUCTORS TITLES', holder: 'Scuderia Ferrari', stat: '16 Titles', isFerrari: true },
    { title: 'MOST DRIVERS TITLES', holder: 'Michael Schumacher / Lewis Hamilton', stat: '7 Titles' },
    { title: 'MOST GRAND PRIX WINS', holder: 'Lewis Hamilton', stat: '105 Wins' },
    { title: 'MOST POLE POSITIONS', holder: 'Lewis Hamilton', stat: '104 Poles' },
    { title: 'MOST PODIUMS', holder: 'Lewis Hamilton', stat: '201 Podiums' },
    { title: 'MOST FERRARI WINS', holder: 'Michael Schumacher', stat: '72 Wins', isFerrari: true },
    { title: 'FASTEST F1 LAP EVER', holder: 'Lewis Hamilton (Monza 2020)', stat: '264.362 km/h' },
  ]

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="HISTORICAL ARCHIVE & RECORDS"
          subtitle="MOTORSPORT HALL OF FAME // 1950 - 2026 PINNACLE CHRONOLOGY"
          context={
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--graphite-400)]">
              <Trophy className="w-3.5 h-3.5 text-[var(--rosso)]" />
              <span>76 SEASONS OF WORLD CHAMPIONSHIPS</span>
            </div>
          }
        />

        <div className="flex flex-col gap-10">
          {/* All-Time Records Grid */}
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
              <Trophy className="w-4 h-4 text-[var(--rosso)]" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
                ALL-TIME FORMULA ONE PINNACLE RECORDS
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {records.map((rec) => (
                <div
                  key={rec.title}
                  className={`p-5 border flex flex-col justify-between ${
                    rec.isFerrari
                      ? 'bg-[var(--graphite-900)] border-[var(--rosso)] border-l-2 border-l-[var(--rosso)]'
                      : 'bg-[var(--graphite-900)] border-white/10'
                  }`}
                >
                  <span className="font-mono text-[10px] text-[var(--graphite-400)] uppercase mb-2">{rec.title}</span>
                  <span className="font-display font-extrabold text-2xl text-white uppercase mb-1 tabular-nums">{rec.stat}</span>
                  <span className="font-mono text-xs text-[var(--rosso)]">{rec.holder}</span>
                </div>
              ))}
            </div>
          </div>

          {/* World Champions Chronology */}
          <div className="bg-[var(--graphite-900)] border border-white/10 p-6">
            <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-3">
              <Award className="w-4 h-4 text-emerald-400" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
                WORLD DRIVERS CHAMPIONS CHRONOLOGY
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 font-mono text-xs">
              {champions.map((c) => (
                <div
                  key={c.year}
                  className={`p-3 border flex items-center justify-between transition-colors ${
                    c.isFerrari
                      ? 'bg-[var(--graphite-800)] border-[var(--rosso)]/60 border-l-2 border-l-[var(--rosso)] text-white font-bold'
                      : 'bg-[var(--graphite-800)]/60 border-white/10 text-[var(--graphite-300)]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-display font-extrabold text-base text-[var(--yellow)] tabular-nums">{c.year}</span>
                    <div>
                      <span className="font-bold text-white uppercase block">{c.driver}</span>
                      <span className="text-[10px] text-[var(--graphite-400)]">{c.team}</span>
                    </div>
                  </div>
                  {c.isFerrari && (
                    <span className="px-1.5 py-0.2 bg-[var(--rosso)] text-white text-[8px] font-bold uppercase">
                      FERRARI
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HistoryView
