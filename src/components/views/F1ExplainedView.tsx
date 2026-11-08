import React, { useState } from 'react'
import { F1_GLOSSARY } from '../../data/f1Data'
import { PageHeader } from '../shell/PageHeader'
import { Badge } from '../common/Badge'
import { BookOpen, Search, Flag, HelpCircle, Layers } from 'lucide-react'

export const F1ExplainedView: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const categories = ['All', 'Aerodynamics', 'Race Control', 'Strategy', 'Chassis & Engine', 'Sporting']

  const filteredGlossary = F1_GLOSSARY.filter((item) => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
    const matchesSearch =
      item.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesCategory && matchesSearch
  })

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="F1 EXPLAINED & MOTORSPORT CODEX"
          subtitle="REGULATIONS, SPORTING PROTOCOLS & TECHNICAL GLOSSARY"
          context={
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="Search F1 terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[var(--graphite-800)] border border-white/15 px-3 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-[var(--rosso)] pl-8"
              />
              <Search className="w-3.5 h-3.5 text-[var(--graphite-400)] absolute left-2.5 top-2.5" />
            </div>
          }
        />

        <div className="flex flex-col gap-8">
          {/* Core Rules Primer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 bg-[var(--graphite-900)] border border-white/10 border-t-2 border-t-[var(--rosso)]">
              <span className="text-[10px] font-mono text-[var(--rosso)] font-bold uppercase block mb-1">01 // RACE FORMAT</span>
              <h3 className="font-display font-bold text-lg text-white uppercase mb-2">GRAND PRIX DISTANCE</h3>
              <p className="font-sans text-xs text-[var(--graphite-300)] leading-relaxed">
                Every Grand Prix (except Monaco) covers the fewest laps exceeding 305 kilometres (189.5 miles) with a strict two-hour active racing time limit.
              </p>
            </div>

            <div className="p-5 bg-[var(--graphite-900)] border border-white/10 border-t-2 border-t-[var(--yellow)]">
              <span className="text-[10px] font-mono text-[var(--yellow)] font-bold uppercase block mb-1">02 // POINTS SYSTEM</span>
              <h3 className="font-display font-bold text-lg text-white uppercase mb-2">25-18-15-12-10-8-6-4-2-1</h3>
              <p className="font-sans text-xs text-[var(--graphite-300)] leading-relaxed">
                Points are awarded to the top 10 finishers. In sprint races, points are awarded to the top 8 finishers (8 down to 1 point).
              </p>
            </div>

            <div className="p-5 bg-[var(--graphite-900)] border border-white/10 border-t-2 border-t-emerald-500">
              <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase block mb-1">03 // TYRE MANDATE</span>
              <h3 className="font-display font-bold text-lg text-white uppercase mb-2">TWO DRY COMPOUNDS</h3>
              <p className="font-sans text-xs text-[var(--graphite-300)] leading-relaxed">
                In dry races, each driver must run at least two different slick tyre compounds (Soft, Medium, Hard), mandating at least one pit stop.
              </p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 pb-3">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 font-mono text-xs uppercase tracking-wider font-bold transition-all border ${
                  selectedCategory === cat
                    ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]'
                    : 'bg-[var(--graphite-800)] text-[var(--graphite-400)] hover:text-white border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Searchable Glossary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredGlossary.map((item) => (
              <div
                key={item.term}
                className="p-5 bg-[var(--graphite-900)] border border-white/10 hover:border-white/20 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="mb-2">
                    <Badge variant="neutral">{item.category.toUpperCase()}</Badge>
                  </div>
                  <h3 className="font-display font-bold text-lg text-white uppercase mb-2">
                    {item.term}
                  </h3>
                  <p className="font-sans text-xs text-[var(--graphite-300)] leading-relaxed">{item.definition}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default F1ExplainedView
