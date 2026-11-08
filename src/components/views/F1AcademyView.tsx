import React, { useState } from 'react'
import { PageHeader } from '../shell/PageHeader'
import { Badge } from '../common/Badge'
import { Trophy, Award, Flag, Users, Sparkles, ChevronRight } from 'lucide-react'

export const F1AcademyView: React.FC = () => {
  const [activeSeries, setActiveSeries] = useState<'f1-academy' | 'f2' | 'f3'>('f1-academy')

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="F1 ACADEMY & FEEDER SERIES"
          subtitle="JUNIOR FORMULA ECOSYSTEM // FIA F2, F3 & F1 ACADEMY CHAMPIONSHIPS"
          context={
            <div className="flex bg-[var(--graphite-800)] p-0.5 border border-white/10 font-mono text-xs">
              {(['f1-academy', 'f2', 'f3'] as const).map((series) => (
                <button
                  key={series}
                  onClick={() => setActiveSeries(series)}
                  className={`px-3 py-1 font-bold uppercase transition-all border ${
                    activeSeries === series ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]' : 'border-transparent text-[var(--graphite-400)] hover:text-white'
                  }`}
                >
                  {series === 'f1-academy' ? 'F1 ACADEMY' : series.toUpperCase()}
                </button>
              ))}
            </div>
          }
        />

        <div className="flex flex-col gap-6">
          {/* Ferrari Driver Academy Spotlight Banner */}
          <div className="p-6 bg-[var(--graphite-900)] border border-white/10 border-l-2 border-l-[var(--rosso)] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="rosso">FERRARI DRIVER ACADEMY</Badge>
                <span className="font-mono text-xs text-[var(--graphite-400)] uppercase">
                  SCUDERIA JUNIOR PROGRAM
                </span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase">
                MAYA WEUG // FDA F1 ACADEMY PILOT
              </h2>
              <p className="font-sans text-xs sm:text-sm text-[var(--graphite-300)] max-w-xl leading-relaxed">
                First female member of the Ferrari Driver Academy, competing in F1 Academy with Prema Racing under the iconic Scuderia Ferrari crest.
              </p>
            </div>

            <div className="flex items-center gap-3 font-mono text-center">
              <div className="bg-[var(--graphite-800)] p-3 border border-white/10 min-w-[70px]">
                <span className="text-[var(--graphite-400)] text-[10px] block uppercase">POLES</span>
                <span className="font-display font-extrabold text-2xl text-[var(--yellow)] tabular-nums">3</span>
              </div>
              <div className="bg-[var(--graphite-800)] p-3 border border-white/10 min-w-[70px]">
                <span className="text-[var(--graphite-400)] text-[10px] block uppercase">PODIUMS</span>
                <span className="font-display font-extrabold text-2xl text-white tabular-nums">7</span>
              </div>
              <div className="bg-[var(--graphite-800)] p-3 border border-white/10 min-w-[70px]">
                <span className="text-[var(--graphite-400)] text-[10px] block uppercase">RANK</span>
                <span className="font-display font-extrabold text-2xl text-emerald-400 tabular-nums">P2</span>
              </div>
            </div>
          </div>

          {/* Support Series Standings Table */}
          <div className="bg-[var(--graphite-900)] border border-white/10 p-6">
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <h3 className="font-display font-bold text-lg text-white uppercase">
                {activeSeries === 'f1-academy' ? 'F1 ACADEMY DRIVER STANDINGS' : `${activeSeries.toUpperCase()} CHAMPIONSHIP LEADERBOARD`}
              </h3>
              <span className="text-[11px] font-mono text-[var(--graphite-400)]">2026 OFFICIAL STANDINGS</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[var(--graphite-400)] text-[10px] uppercase">
                    <th className="py-2.5 px-3">POS</th>
                    <th className="py-2.5 px-3">DRIVER</th>
                    <th className="py-2.5 px-3">TEAM</th>
                    <th className="py-2.5 px-3 text-center">WINS</th>
                    <th className="py-2.5 px-3 text-center">PODIUMS</th>
                    <th className="py-2.5 px-3 text-right">POINTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {[
                    { pos: 1, name: 'Abbi Pulling', team: 'Rodin Motorsport (Alpine)', wins: 7, podiums: 12, pts: 268 },
                    { pos: 2, name: 'Maya Weug', team: 'MP Motorsport (Ferrari)', wins: 2, podiums: 8, pts: 172, isFerrari: true },
                    { pos: 3, name: 'Doriane Pin', team: 'Prema Racing (Mercedes)', wins: 2, podiums: 6, pts: 165 },
                    { pos: 4, name: 'Chloe Chambers', team: 'Campos Racing (Haas)', wins: 1, podiums: 4, pts: 112 },
                  ].map((row) => (
                    <tr
                      key={row.pos}
                      className={`hover:bg-[var(--graphite-800)] transition-colors ${
                        row.isFerrari ? 'bg-[var(--graphite-800)]/60 border-l-2 border-l-[var(--rosso)]' : ''
                      }`}
                    >
                      <td className="py-3 px-3 font-display font-extrabold text-sm tabular-nums">P{row.pos}</td>
                      <td className="py-3 px-3 font-display font-bold text-white uppercase">{row.name}</td>
                      <td className="py-3 px-3 text-[var(--graphite-400)]">{row.team}</td>
                      <td className="py-3 px-3 text-center text-[var(--yellow)] tabular-nums">{row.wins}</td>
                      <td className="py-3 px-3 text-center text-white tabular-nums">{row.podiums}</td>
                      <td className="py-3 px-3 text-right font-display font-bold text-sm text-white tabular-nums">{row.pts} PTS</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default F1AcademyView
