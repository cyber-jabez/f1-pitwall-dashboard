import React, { useState } from 'react'
import { PageHeader } from '../shell/PageHeader'
import { Button } from '../common/Button'
import { Badge } from '../common/Badge'
import { Users, Award, Flame, MessageSquare, Check, Sparkles } from 'lucide-react'

export const CommunityView: React.FC = () => {
  const [selectedDriverVote, setSelectedDriverVote] = useState<string>('charles-leclerc')
  const [voted, setVoted] = useState(false)
  const [predictionWinner, setPredictionWinner] = useState('Charles Leclerc')

  const handleVote = () => {
    setVoted(true)
  }

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="TIFOSI TRIBUNE"
          subtitle="GLOBAL FAN DISPATCHES, PREDICTION LEDGER & COMMUNITY POLLS"
          context={
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[var(--graphite-300)] uppercase tracking-wider tabular-nums">
                14,280 TIFOSI PARTICIPATING
              </span>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Driver of the Day Poll & Race Predictions (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Driver of the Day Voting Card */}
            <div className="p-6 bg-[var(--graphite-900)] border border-white/10">
              <div className="flex justify-between items-center mb-4">
                <Badge variant="rosso">OFFICIAL FAN POLL</Badge>
                <span className="font-mono text-xs text-emerald-400 font-bold tabular-nums">14,280 VOTES RECORDED</span>
              </div>

              <h2 className="font-display font-extrabold text-2xl text-white uppercase mb-2">
                DRIVER OF THE DAY // MONZA GRAND PRIX
              </h2>
              <p className="font-sans text-xs text-[var(--graphite-300)] mb-6 leading-relaxed">
                Vote for the driver who displayed supreme racecraft, tire preservation, and courage at the Temple of Speed.
              </p>

              <div className="flex flex-col gap-2 mb-6 font-mono text-xs">
                {[
                  { id: 'charles-leclerc', name: 'Charles Leclerc (#16)', team: 'Scuderia Ferrari', pct: '64%' },
                  { id: 'lewis-hamilton', name: 'Lewis Hamilton (#44)', team: 'Scuderia Ferrari', pct: '21%' },
                  { id: 'oscar-piastri', name: 'Oscar Piastri (#81)', team: 'McLaren F1 Team', pct: '9%' },
                  { id: 'lando-norris', name: 'Lando Norris (#4)', team: 'McLaren F1 Team', pct: '6%' },
                ].map((cand) => (
                  <div
                    key={cand.id}
                    onClick={() => setSelectedDriverVote(cand.id)}
                    className={`p-3.5 border cursor-pointer transition-colors flex items-center justify-between ${
                      selectedDriverVote === cand.id
                        ? 'bg-[var(--graphite-800)] border-[var(--rosso)] border-l-2 border-l-[var(--rosso)]'
                        : 'bg-[var(--graphite-800)]/60 border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-4 h-4 border border-white/30 flex items-center justify-center">
                        {selectedDriverVote === cand.id && <span className="w-2 h-2 bg-[var(--rosso)]" />}
                      </span>
                      <div>
                        <span className="font-display font-bold text-sm text-white block">{cand.name}</span>
                        <span className="text-[10px] text-[var(--graphite-400)]">{cand.team}</span>
                      </div>
                    </div>
                    {voted && <span className="font-bold text-xs text-[var(--yellow)] tabular-nums">{cand.pct}</span>}
                  </div>
                ))}
              </div>

              <button
                onClick={handleVote}
                disabled={voted}
                className="w-full py-3 bg-[var(--rosso)] hover:bg-[var(--rosso-bright)] disabled:opacity-50 text-white font-mono font-bold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2"
              >
                <Flame className="w-4 h-4" />
                <span>{voted ? 'VOTE RECORDED // GRAZIE TIFOSO!' : 'SUBMIT OFFICIAL VOTE'}</span>
              </button>
            </div>

            {/* Grand Prix Winner Prediction */}
            <div className="p-6 bg-[var(--graphite-900)] border border-white/10">
              <h3 className="font-display font-bold text-xl text-white uppercase mb-2">
                GRAND PRIX WINNER PREDICTOR
              </h3>
              <p className="font-sans text-xs text-[var(--graphite-300)] mb-4 leading-relaxed">
                Lock in your prediction for the next race to climb the global Tifosi leaderboard.
              </p>

              <div className="flex gap-2">
                <select
                  value={predictionWinner}
                  onChange={(e) => setPredictionWinner(e.target.value)}
                  className="flex-1 bg-[var(--graphite-800)] border border-white/15 px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-[var(--rosso)]"
                >
                  <option value="Charles Leclerc">Charles Leclerc (Ferrari)</option>
                  <option value="Lewis Hamilton">Lewis Hamilton (Ferrari)</option>
                  <option value="Max Verstappen">Max Verstappen (Red Bull)</option>
                  <option value="Lando Norris">Lando Norris (McLaren)</option>
                </select>

                <Button
                  variant="primary"
                  onClick={() => alert(`Prediction locked in for ${predictionWinner}!`)}
                >
                  LOCK IN
                </Button>
              </div>
            </div>
          </div>

          {/* Right Column: Debate of the Week & Comments (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="p-6 bg-[var(--graphite-900)] border border-white/10">
              <span className="font-mono text-xs text-[var(--rosso)] font-bold uppercase tracking-wider block mb-2">
                DEBATE OF THE WEEK
              </span>
              <h3 className="font-display font-bold text-xl text-white uppercase leading-snug mb-3">
                "WILL HAMILTON OR LECLERC SECURE FERRARI'S 16TH WORLD DRIVERS TITLE FIRST?"
              </h3>
              <p className="font-sans text-xs text-[var(--graphite-300)] leading-relaxed mb-6">
                With Lewis Hamilton joining Charles Leclerc in Maranello, who possesses the ultimate championship edge across a 24-race calendar?
              </p>

              {/* Comment Thread */}
              <div className="flex flex-col gap-2.5 font-mono text-xs pt-4 border-t border-white/10">
                <div className="p-3 bg-[var(--graphite-800)] border border-white/10">
                  <div className="flex justify-between text-[10px] text-[var(--graphite-400)] mb-1">
                    <span className="text-[var(--rosso)] font-bold">@TifosiCurvaNord</span>
                    <span>12m ago</span>
                  </div>
                  <p className="text-[var(--graphite-200)] leading-relaxed">
                    Leclerc has one-lap qualifying pace unmatched by anyone. If the SF-25 gives him pole, he controls the race pace.
                  </p>
                </div>

                <div className="p-3 bg-[var(--graphite-800)] border border-white/10">
                  <div className="flex justify-between text-[10px] text-[var(--graphite-400)] mb-1">
                    <span className="text-[var(--yellow)] font-bold">@SilverstoneScarlet</span>
                    <span>45m ago</span>
                  </div>
                  <p className="text-[var(--graphite-200)] leading-relaxed">
                    Hamilton's race management and Sunday tire preservation over a full 50-lap stint is where championships are clinched.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CommunityView
