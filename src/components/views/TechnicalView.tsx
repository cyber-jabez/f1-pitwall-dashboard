import React from 'react'
import { TECHNICAL_ARTICLES } from '../../data/f1Data'
import WindTunnelLab from '../sections/WindTunnelLab'
import { PageHeader } from '../shell/PageHeader'
import { Badge } from '../common/Badge'
import { Layers } from 'lucide-react'

export const TechnicalView: React.FC = () => {
  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="TECHNICAL INNOVATION & CFD ANALYSIS"
          subtitle="MOTORSPORT AERODYNAMICS, POWERTRAIN ARCHITECTURE & REGULATION ANALYSIS"
          context={
            <div className="flex items-center gap-2 font-mono text-xs text-[var(--graphite-400)]">
              <span className="w-1.5 h-1.5 bg-emerald-400" />
              <span>MARANELLO CFD LAB & WIND TUNNEL</span>
            </div>
          }
        />

        <div className="flex flex-col gap-10">
          {/* Interactive Aerodynamics Wind Tunnel Particle Lab */}
          <WindTunnelLab />

          {/* Technical Articles Archive */}
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-white/10 pb-2">
              <Layers className="w-4 h-4 text-[var(--rosso)]" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
                TECHNICAL ENGINEERING ANALYSES
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {TECHNICAL_ARTICLES.map((article) => (
                <div
                  key={article.id}
                  className="p-5 bg-[var(--graphite-900)] border border-white/10 hover:border-white/20 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex justify-between items-center text-xs font-mono text-[var(--graphite-400)] mb-3">
                      <Badge variant="neutral">{article.category.toUpperCase()}</Badge>
                      <span className="text-[11px]">{article.readTime}</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-white uppercase mb-2">
                      {article.title}
                    </h3>
                    <p className="font-sans text-xs text-[var(--graphite-300)] mb-4 leading-relaxed">{article.summary}</p>
                    <p className="font-sans text-xs text-[var(--graphite-400)] leading-relaxed border-t border-white/10 pt-3">
                      {article.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TechnicalView
