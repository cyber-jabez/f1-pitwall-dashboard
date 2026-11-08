import React, { useState, useEffect } from 'react'
import { NEWS_ARTICLES, NewsArticle } from '../../data/f1Data'
import { DataProvenanceBadge } from '../ui/DataProvenanceBadge'
import { createProvenance } from '../../services/dataProvenance'
import { PageHeader } from '../shell/PageHeader'
import { Badge } from '../common/Badge'
import { Clock, X, User, Newspaper, ArrowRight, ExternalLink } from 'lucide-react'

export const NewsView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null)

  const categories = ['All', 'Breaking', 'Ferrari', 'Technical', 'Driver Transfers', 'FIA', 'F1 Academy']

  const filteredArticles = NEWS_ARTICLES.filter((article) => {
    if (selectedCategory === 'All') return true
    return article.category === selectedCategory
  })

  // Keyboard navigation for modal: Esc closes
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && activeArticle) {
        setActiveArticle(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeArticle])

  const newsProvenance = createProvenance(
    'Scuderia Ferrari & FIA Press Office',
    'https://www.ferrari.com/en-EN/formula1/articles',
    'HISTORICAL',
    'OFFICIALLY_VERIFIED'
  )

  const leadArticle = filteredArticles[0]
  const secondaryArticles = filteredArticles.slice(1)

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="PADDOCK DISPATCHES"
          subtitle="OFFICIAL FIA & SCUDERIA PRESS RELEASES // VERIFIED WIRE"
          context={
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[var(--graphite-300)] uppercase tracking-wider tabular-nums">
                {filteredArticles.length} DISPATCHES
              </span>
            </div>
          }
        />

        {/* Category Navigation Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex flex-wrap items-center gap-1 sm:gap-2">
            {categories.map((cat) => {
              const isActive = selectedCategory === cat
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-mono font-medium uppercase tracking-wider transition-colors relative ${
                    isActive
                      ? 'text-white bg-[var(--graphite-800)]'
                      : 'text-[var(--graphite-400)] hover:text-white'
                  }`}
                >
                  {cat}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[var(--rosso)]" />
                  )}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--graphite-400)]">
            <Newspaper className="w-3.5 h-3.5 text-[var(--rosso)]" />
            <span>DISPATCH CADENCE: CONTINUOUS</span>
          </div>
        </div>

        {/* Provenance Badge */}
        <div className="mb-6">
          <DataProvenanceBadge
            provenance={newsProvenance}
            title="Official Editorial Ingestion // Scuderia Ferrari & FIA"
          />
        </div>

        {/* Editorial Layout: Lead Hero Story + Secondary Dense Wire */}
        {leadArticle && (
          <div className="mb-8">
            <div
              onClick={() => setActiveArticle(leadArticle)}
              className="group cursor-pointer bg-[var(--graphite-900)] border border-white/10 hover:border-white/20 transition-all grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
            >
              {leadArticle.image && (
                <div className="lg:col-span-7 relative aspect-[16/9] lg:aspect-auto overflow-hidden bg-[var(--black)] border-b lg:border-b-0 lg:border-r border-white/10">
                  <img
                    src={leadArticle.image}
                    alt={leadArticle.title}
                    className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 transition-all duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--graphite-900)] via-transparent to-transparent lg:hidden" />
                  <div className="absolute top-3 left-3">
                    <Badge variant={leadArticle.category === 'Breaking' ? 'rosso' : 'neutral'}>
                      {leadArticle.category.toUpperCase()}
                    </Badge>
                  </div>
                </div>
              )}

              <div className={`${leadArticle.image ? 'lg:col-span-5' : 'lg:col-span-12'} p-6 sm:p-8 flex flex-col justify-between`}>
                <div>
                  <div className="hidden lg:flex items-center gap-2 mb-3">
                    <Badge variant={leadArticle.category === 'Breaking' ? 'rosso' : 'neutral'}>
                      {leadArticle.category.toUpperCase()}
                    </Badge>
                    <span className="font-mono text-[11px] text-[var(--graphite-400)] tabular-nums">
                      {leadArticle.date}
                    </span>
                  </div>

                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase tracking-tight leading-tight mb-3 group-hover:text-[var(--graphite-200)] transition-colors">
                    {leadArticle.title}
                  </h2>

                  <p className="font-sans text-sm text-[var(--graphite-300)] leading-relaxed line-clamp-3 sm:line-clamp-4 mb-6">
                    {leadArticle.summary}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between font-mono text-xs">
                  <div className="flex items-center gap-3 text-[var(--graphite-400)]">
                    <span className="text-[var(--graphite-200)] uppercase font-semibold">{leadArticle.source}</span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {leadArticle.readingTime}
                    </span>
                  </div>

                  <span className="flex items-center gap-1 text-[var(--rosso)] font-bold text-xs uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                    READ <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Secondary Wire List: Ruled Hairstyle Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {secondaryArticles.map((article) => (
            <article
              key={article.id}
              onClick={() => setActiveArticle(article)}
              className="group cursor-pointer bg-[var(--graphite-900)] border border-white/10 hover:border-white/20 p-5 flex flex-col justify-between transition-colors relative"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-[var(--graphite-400)] mb-3">
                  <Badge variant={article.category === 'Breaking' ? 'rosso' : 'neutral'}>
                    {article.category.toUpperCase()}
                  </Badge>
                  <span className="flex items-center gap-1 text-[11px] tabular-nums">
                    <Clock className="w-3 h-3" />
                    {article.readingTime}
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg text-white uppercase leading-snug tracking-tight mb-2 group-hover:text-[var(--graphite-200)] transition-colors">
                  {article.title}
                </h3>

                <p className="font-sans text-xs text-[var(--graphite-300)] line-clamp-3 mb-4 leading-relaxed">
                  {article.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-[var(--graphite-400)]">
                <span className="uppercase text-[var(--graphite-300)] font-medium truncate max-w-[160px]">
                  {article.source}
                </span>
                <span className="tabular-nums">{article.date}</span>
              </div>
            </article>
          ))}
        </div>

        {/* Empty State */}
        {filteredArticles.length === 0 && (
          <div className="p-12 text-center bg-[var(--graphite-900)] border border-white/10">
            <p className="font-display font-bold text-lg text-white uppercase tracking-tight mb-2">
              NO DISPATCHES IN THIS CATEGORY
            </p>
            <p className="font-mono text-xs text-[var(--graphite-400)] mb-4">
              Select another topic or return to all dispatches.
            </p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="px-4 py-2 bg-[var(--rosso)] text-white font-mono text-xs uppercase tracking-wider font-bold"
            >
              SHOW ALL DISPATCHES
            </button>
          </div>
        )}

        {/* Full Article Reader Modal (Strict 680px editorial measure) */}
        {activeArticle && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
            onClick={() => setActiveArticle(null)}
          >
            <div
              className="relative w-full max-w-[680px] max-h-[88vh] overflow-y-auto bg-[var(--graphite-900)] border border-white/15 p-6 sm:p-8"
              style={{ boxShadow: '0 24px 48px rgba(0,0,0,0.85)' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setActiveArticle(null)}
                aria-label="Close article reader"
                className="absolute top-4 right-4 w-8 h-8 bg-[var(--graphite-800)] border border-white/15 hover:border-[var(--rosso)] hover:text-[var(--rosso)] text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Article Metadata Bar */}
              <div className="flex items-center gap-2 mb-3 font-mono text-xs">
                <Badge variant={activeArticle.category === 'Breaking' ? 'rosso' : 'neutral'}>
                  {activeArticle.category.toUpperCase()}
                </Badge>
                <span className="text-[var(--graphite-400)] text-[11px] tabular-nums">
                  {activeArticle.date}
                </span>
                <span className="text-[var(--graphite-400)]">·</span>
                <span className="text-[var(--graphite-400)] text-[11px] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {activeArticle.readingTime}
                </span>
              </div>

              {/* Article Headline */}
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase leading-tight tracking-tight mb-4 pr-10">
                {activeArticle.title}
              </h2>

              {/* Author & Source Byline */}
              <div className="flex items-center gap-3 font-mono text-xs text-[var(--graphite-400)] mb-6 pb-4 border-b border-white/10">
                <span className="flex items-center gap-1.5 text-[var(--graphite-200)]">
                  <User className="w-3.5 h-3.5 text-[var(--rosso)]" />
                  BY {activeArticle.author.toUpperCase()}
                </span>
                <span>//</span>
                <span className="text-[var(--graphite-300)] uppercase font-medium">SOURCE: {activeArticle.source}</span>
              </div>

              {/* Hero Image if present */}
              {activeArticle.image && (
                <div className="mb-6 border border-white/10 overflow-hidden bg-[var(--black)]">
                  <img
                    src={activeArticle.image}
                    alt={activeArticle.title}
                    className="w-full h-auto max-h-[360px] object-cover grayscale contrast-125"
                  />
                </div>
              )}

              {/* Standfirst & Body */}
              <div className="font-sans text-sm sm:text-base text-[var(--graphite-200)] leading-relaxed space-y-4 mb-6">
                <p className="font-medium text-white text-base sm:text-lg border-l-2 border-[var(--rosso)] pl-4 py-1 leading-normal">
                  {activeArticle.summary}
                </p>
                <p className="leading-relaxed text-[var(--graphite-200)] whitespace-pre-line">
                  {activeArticle.content}
                </p>
              </div>

              {/* Tags and Close Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                <div className="flex flex-wrap gap-1.5">
                  {activeArticle.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 bg-[var(--graphite-800)] border border-white/10 font-mono text-[10px] text-[var(--graphite-400)] uppercase"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => setActiveArticle(null)}
                  className="px-3 py-1 bg-[var(--graphite-800)] hover:bg-[var(--graphite-700)] border border-white/15 text-white font-mono text-xs uppercase tracking-wider"
                >
                  CLOSE READER
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default NewsView
