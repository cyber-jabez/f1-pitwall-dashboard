import React, { useState } from 'react'
import { HISTORIC_FERRARI_CARS, DRIVERS } from '../../data/f1Data'
import { FerrariAudioEngine } from '../audio/WebAudioEngine'
import Ferrari3DViewer, { CarConfig } from '../3d/Ferrari3DViewer'
import SteeringWheelSimulator from '../sections/SteeringWheelSimulator'
import { PageHeader } from '../shell/PageHeader'
import { Button } from '../common/Button'
import { Trophy, Shield, Sparkles, Zap } from 'lucide-react'

interface FerrariHubViewProps {
  audioEngine: FerrariAudioEngine
}

export const FerrariHubView: React.FC<FerrariHubViewProps> = ({ audioEngine }) => {
  const [selectedHistoricCar, setSelectedHistoricCar] = useState(HISTORIC_FERRARI_CARS[0])
  const [carConfig, setCarConfig] = useState<CarConfig>({
    paintColor: '#DC0000',
    paintName: 'Rosso Corsa',
    caliperColor: '#F5C400',
    caliperName: 'Giallo Modena',
    rimStyle: 'forged',
    livery: 'tricolore',
    headlightsOn: true,
    activeAero: true,
    autoRotate: true,
    viewMode: 'exterior',
    manettino: 'race',
  })

  const leclerc = DRIVERS.find((d) => d.id === 'charles-leclerc')!
  const hamilton = DRIVERS.find((d) => d.id === 'lewis-hamilton')!

  return (
    <div className="min-h-screen bg-[var(--ink)] text-white select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <PageHeader
          title="SCUDERIA FERRARI"
          subtitle="MARANELLO TECHNICAL SANCTUARY & CORSE CLIENTI ATELIER"
          context={
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[var(--graphite-300)] uppercase tracking-wider hidden sm:inline">
                MODENA · MARANELLO · 44.5325° N, 10.8642° E
              </span>
              <a href="#live-telemetry-ferrari">
                <Button variant="primary" size="sm" icon={<Zap className="w-3.5 h-3.5" />}>
                  TELEMETRY
                </Button>
              </a>
            </div>
          }
        />

        <div className="flex flex-col gap-10">
          {/* Ferrari Driver Lineup: Leclerc & Hamilton Side-by-Side */}
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/10">
              <Shield className="w-4 h-4 text-[var(--rosso)]" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
                2025/2026 SCUDERIA PILOTI LINEUP
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Charles Leclerc */}
              <div className="p-6 bg-[var(--graphite-900)] border border-white/10 border-t-2 border-t-[var(--rosso)] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="w-12 h-12 bg-[var(--rosso)] text-white font-display font-extrabold text-2xl flex items-center justify-center">
                      16
                    </span>
                    <span className="font-mono text-[10px] font-bold text-emerald-400 bg-emerald-950/40 px-2.5 py-0.5 border border-emerald-800 uppercase">
                      MONACO GP WINNER
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase mb-1">
                    CHARLES LECLERC
                  </h3>
                  <span className="font-mono text-xs text-[var(--rosso)] font-bold uppercase block mb-3">
                    MONZA GP WINNER (2019 & 2024) // 26 POLE POSITIONS
                  </span>
                  <p className="font-sans text-xs sm:text-sm text-[var(--graphite-300)] leading-relaxed mb-6">
                    {leclerc.bio}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2 font-mono text-center pt-3 border-t border-white/10 text-xs">
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">WINS</span>
                    <span className="font-bold text-[var(--rosso)] text-base tabular-nums">{leclerc.wins}</span>
                  </div>
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">PODIUMS</span>
                    <span className="font-bold text-white text-base tabular-nums">{leclerc.podiums}</span>
                  </div>
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">POLES</span>
                    <span className="font-bold text-[var(--yellow)] text-base tabular-nums">{leclerc.poles}</span>
                  </div>
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">POINTS</span>
                    <span className="font-bold text-emerald-400 text-base tabular-nums">{leclerc.seasonPoints}</span>
                  </div>
                </div>
              </div>

              {/* Lewis Hamilton */}
              <div className="p-6 bg-[var(--graphite-900)] border border-white/10 border-t-2 border-t-[var(--yellow)] flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <span className="w-12 h-12 bg-[var(--yellow)] text-black font-display font-extrabold text-2xl flex items-center justify-center">
                      44
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[var(--yellow)] bg-amber-950/40 px-2.5 py-0.5 border border-amber-800 uppercase">
                      7x WORLD CHAMPION
                    </span>
                  </div>
                  <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white uppercase mb-1">
                    LEWIS HAMILTON
                  </h3>
                  <span className="font-mono text-xs text-[var(--yellow)] font-bold uppercase block mb-3">
                    105 WINS // 201 PODIUMS // 104 POLE POSITIONS
                  </span>
                  <p className="font-sans text-xs sm:text-sm text-[var(--graphite-300)] leading-relaxed mb-6">
                    {hamilton.bio}
                  </p>
                </div>

                <div className="grid grid-cols-4 gap-2 font-mono text-center pt-3 border-t border-white/10 text-xs">
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">TITLES</span>
                    <span className="font-bold text-[var(--yellow)] text-base tabular-nums">{hamilton.championships}</span>
                  </div>
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">WINS</span>
                    <span className="font-bold text-[var(--rosso)] text-base tabular-nums">{hamilton.wins}</span>
                  </div>
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">PODIUMS</span>
                    <span className="font-bold text-white text-base tabular-nums">{hamilton.podiums}</span>
                  </div>
                  <div className="bg-[var(--graphite-800)] p-2 border border-white/10">
                    <span className="text-[var(--graphite-400)] text-[9px] block uppercase">POINTS</span>
                    <span className="font-bold text-emerald-400 text-base tabular-nums">{hamilton.seasonPoints}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 3D Atelier Configurator Embed */}
          <div>
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/10">
              <Sparkles className="w-4 h-4 text-[var(--rosso)]" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
                MARANELLO 3D ATELIER // TAILOR MADE CONFIGURATOR
              </h2>
            </div>
            <div className="h-[520px] overflow-hidden border border-white/10 bg-[var(--black)]">
              <Ferrari3DViewer config={carConfig} onConfigChange={setCarConfig} />
            </div>
          </div>

          {/* Steering Wheel Simulator Embed */}
          <SteeringWheelSimulator audioEngine={audioEngine} />

          {/* Historic Ferrari Cars Archive */}
          <div>
            <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/10">
              <Trophy className="w-4 h-4 text-[var(--rosso)]" />
              <h2 className="font-display font-bold text-lg text-white uppercase tracking-wider">
                HISTORIC FERRARI CARS ARCHIVE
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {HISTORIC_FERRARI_CARS.map((car) => {
                const isSelected = selectedHistoricCar.name === car.name

                return (
                  <div
                    key={car.name}
                    onClick={() => setSelectedHistoricCar(car)}
                    className={`p-5 border cursor-pointer transition-colors flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[var(--graphite-800)] border-[var(--rosso)] border-l-2 border-l-[var(--rosso)]'
                        : 'bg-[var(--graphite-900)] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div>
                      <span className="font-mono text-[10px] text-[var(--rosso)] font-bold block mb-1 uppercase tracking-wider">
                        SEASON {car.season}
                      </span>
                      <h3 className="font-display font-bold text-lg text-white uppercase mb-2">
                        {car.name}
                      </h3>
                      <p className="font-sans text-xs text-[var(--graphite-300)] mb-4 line-clamp-3 leading-relaxed">
                        {car.historicalSignificance}
                      </p>
                    </div>

                    <div className="font-mono text-[10px] text-[var(--graphite-400)] pt-3 border-t border-white/10">
                      <span className="text-white block font-bold truncate uppercase">{car.engine}</span>
                      <span className="text-emerald-400 block mt-1 uppercase">{car.championshipsWon}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FerrariHubView
