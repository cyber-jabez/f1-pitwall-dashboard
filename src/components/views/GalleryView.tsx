import React, { useState } from 'react'
import { PageHeader } from '../shell/PageHeader'
import { Badge } from '../common/Badge'
import { X } from 'lucide-react'

interface GalleryItem {
  id: string
  title: string
  subtitle: string
  category: 'Ferrari' | 'Hamilton' | 'Historic' | 'Circuits' | 'Pit Lane'
  image: string
}

const galleryItems: GalleryItem[] = [
  {
    id: '1',
    title: 'SF-24 at Variante del Rettifilo',
    subtitle: 'Charles Leclerc locks up brakes approaching 350 km/h at Monza',
    category: 'Ferrari',
    image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '2',
    title: 'Lewis Hamilton Maranello Transition',
    subtitle: 'Seven-time World Champion prepares for the scarlet machine in 2025',
    category: 'Hamilton',
    image: 'https://images.unsplash.com/photo-1541348263662-e0c8de4259ba?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '3',
    title: 'Monaco Harbor Grand Prix',
    subtitle: 'Armco barriers and swimming pool chicane under Mediterranean sun',
    category: 'Circuits',
    image: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '4',
    title: 'Sub-2 Second Pit Stop Choreography',
    subtitle: 'Twenty mechanics perform wheel nut torque in 1.90 seconds flat',
    category: 'Pit Lane',
    image: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '5',
    title: 'Scuderia Ferrari F2004 V10 Era',
    subtitle: 'Michael Schumacher\'s dominant 13-win championship winning masterpiece',
    category: 'Historic',
    image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: '6',
    title: 'Spa-Francorchamps Raidillon Crest',
    subtitle: 'Compression into Eau Rouge flat out in eighth gear',
    category: 'Circuits',
    image: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1200&q=80',
  },
]

export const GalleryView: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  const categories = ['All', 'Ferrari', 'Hamilton', 'Historic', 'Circuits', 'Pit Lane']

  const filteredItems = galleryItems.filter(
    (item) => activeCategory === 'All' || item.category === activeCategory
  )

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="MOTORSPORT GALLERY"
          subtitle="CINEMATIC MOTORSPORT PHOTOGRAPHY // CORSE GALLERIA"
          context={
            <div className="flex flex-wrap gap-1 bg-[var(--graphite-800)] p-0.5 border border-white/10 font-mono text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 font-bold uppercase transition-all border ${
                    activeCategory === cat ? 'bg-[var(--rosso)] text-white border-[var(--rosso)]' : 'border-transparent text-[var(--graphite-400)] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedImage(item.image)}
              className="group relative overflow-hidden aspect-[4/3] bg-[var(--graphite-900)] border border-white/10 hover:border-white/20 transition-all cursor-pointer"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--black)]/95 via-[var(--black)]/40 to-transparent flex flex-col justify-end p-5">
                <div className="mb-2">
                  <Badge variant={item.category === 'Ferrari' ? 'rosso' : 'neutral'}>
                    {item.category.toUpperCase()}
                  </Badge>
                </div>
                <h3 className="font-display font-bold text-lg text-white uppercase leading-snug">
                  {item.title}
                </h3>
                <p className="font-sans text-xs text-[var(--graphite-300)] line-clamp-1 mt-1">{item.subtitle}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Lightbox Modal */}
        {selectedImage && (
          <div
            onClick={() => setSelectedImage(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
          >
            <button
              onClick={() => setSelectedImage(null)}
              aria-label="Close image preview"
              className="absolute top-6 right-6 w-9 h-9 bg-[var(--graphite-800)] hover:bg-[var(--rosso)] border border-white/10 text-white flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={selectedImage}
              alt="Enlarged gallery view"
              className="max-w-5xl max-h-[85vh] border border-white/15 object-contain"
              style={{ boxShadow: '0 24px 48px rgba(0,0,0,0.85)' }}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default GalleryView
