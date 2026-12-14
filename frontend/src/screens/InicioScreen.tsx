import React from 'react';
import { ArrowRight, Clock, Home, Search, Users } from 'lucide-react';
import { heroImage } from '../api/presentation';
import type { ScreenId, ViewportMode } from '../uiTypes';
import { EngineTag, SafeMedia } from '../components/AppChrome';

interface InicioScreenProps {
  viewport: ViewportMode;
  onNavigate: (screen: ScreenId, accommodationId?: string) => void;
}

export const InicioScreen: React.FC<InicioScreenProps> = ({ viewport, onNavigate }) => {
  const isMobile = viewport === 'mobile';

  return (
    <main className={`${isMobile ? 'px-4 py-6 space-y-8' : 'max-w-7xl mx-auto px-6 py-10 space-y-12'}`}>
      {/* Hero Split */}
      <section
        aria-labelledby="hero-heading"
        className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-10 items-stretch'}`}
      >
        <div className={`${isMobile ? '' : 'col-span-6 flex flex-col justify-center'} space-y-5`}>
          <p className="text-xs font-semibold tracking-wide text-[#0F4C5C]">
            Turismo global · Demostración educativa NoSQL
          </p>
          <h1
            id="hero-heading"
            className={`${
              isMobile ? 'text-3xl' : 'text-4xl lg:text-[44px]'
            } font-display font-bold text-[#0F172A] leading-[1.12] tracking-tight text-balance`}
          >
            Encuentra tu próximo destino y descubre dónde viajar
          </h1>
          <p className="text-base text-[#475569] leading-relaxed max-w-xl">
            Explora hospedajes con comodidades únicas, descubre restaurantes recomendados por el
            círculo de tus amigos y organiza tu selección temporal de estancia en un solo lugar.
          </p>

          {/* Buscador rápido hacia catálogo */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-2 flex flex-col sm:flex-row gap-2 max-w-xl">
            <div className="flex items-center gap-2.5 px-3 py-2 flex-1">
              <Search className="w-4 h-4 text-[#64748B] shrink-0" aria-hidden="true" />
              <input
                type="text"
                readOnly
                value="Orizaba, Oaxaca o Tulum · Próxima estancia"
                aria-label="Destino sugerido para explorar alojamientos"
                className="w-full text-sm text-[#0F172A] bg-transparent focus:outline-none truncate"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alojamientos')}
              className="px-5 py-2.5 rounded-lg bg-[#E07A5F] hover:bg-[#C8644B] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-2"
            >
              <span>Explorar alojamientos</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('recomendaciones')}
              className="px-4 py-2 rounded-lg border border-[#CBD5E1] bg-white text-sm font-semibold text-[#0F172A] hover:border-[#0F4C5C] hover:text-[#0F4C5C] transition-colors whitespace-nowrap"
            >
              Ver recomendaciones sociales
            </button>
            <span className="text-xs text-[#64748B]">
              Entorno educativo sin pagos ni disponibilidad real
            </span>
          </div>
        </div>

        <div className={`${isMobile ? 'h-56' : 'col-span-6 min-h-[360px]'} rounded-2xl overflow-hidden border border-[#E2E8F0] bg-slate-100`}>
          <SafeMedia
            src={heroImage}
            alt="Costa y montañas mexicanas al atardecer representando destinos de TravelNoSQL"
            loading="eager"
            className="w-full h-full object-cover"
          />
        </div>
      </section>

      {/* Tres experiencias de TravelNoSQL */}
      <section aria-labelledby="scenarios-heading" className="space-y-5">
        <div>
          <h2 id="scenarios-heading" className="text-2xl font-display font-bold text-[#0F172A]">
            Planifica cada parte de tu viaje
          </h2>
          <p className="text-sm text-[#475569] mt-1">
            Cada sección de la plataforma utiliza el modelo NoSQL que mejor se adapta a la experiencia del viajero.
          </p>
        </div>

        <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-3 gap-6'}`}>
          {/* Escenario 1: MongoDB */}
          <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <EngineTag engine="mongodb" label="MongoDB · Documentos" />
                <Home className="w-4 h-4 text-[#059669]" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-display font-bold text-[#0F172A]">
                Alojamientos con estilo propio
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Compara cabañas de montaña, villas frente al mar y lofts urbanos, cada uno con características y amenidades distintas.
              </p>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-xs text-[#334155] space-y-1">
                <p className="font-medium text-[#0F172A]">Destinos destacados</p>
                <p>Orizaba (chimenea) · Tulum (alberca y spa) · Oaxaca (terraza)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('alojamientos')}
              className="w-full px-4 py-2.5 rounded-lg bg-[#0F4C5C] hover:bg-[#16697A] text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Ir al catálogo</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>

          {/* Escenario 2: Neo4j */}
          <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <EngineTag engine="neo4j" label="Neo4j · Grafos" />
                <Users className="w-4 h-4 text-[#4338CA]" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-display font-bold text-[#0F172A]">
                Recomendaciones de tu círculo
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Descubre a qué amigos de tus amigos les gustó el restaurante que planeas visitar hoy, con conexiones claras.
              </p>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-xs text-[#334155] space-y-1">
                <p className="font-medium text-[#0F172A]">Conexiones de confianza</p>
                <p>Tus amigos directos conectan con viajeros que ya visitaron cada lugar</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('recomendaciones')}
              className="w-full px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#4338CA] hover:text-[#3730A3] text-[#0F172A] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Ver recomendaciones</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>

          {/* Escenario 3: Valkey */}
          <article className="bg-white border border-[#E2E8F0] rounded-xl p-6 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <EngineTag engine="valkey" label="Valkey · Clave-Valor" />
                <Clock className="w-4 h-4 text-[#B45309]" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-display font-bold text-[#0F172A]">
                Carrito temporal de viaje
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                Guarda tus alojamientos elegidos por una hora mientras comparas fechas y huéspedes, con expiración automática.
              </p>
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 text-xs text-[#334155] space-y-1">
                <p className="font-medium text-[#0F172A]">Selección temporal activa</p>
                <p>Se renueva automáticamente cada vez que ajustas tu carrito</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('carrito')}
              className="w-full px-4 py-2.5 rounded-lg border border-[#CBD5E1] bg-white hover:border-[#B45309] hover:text-[#92400E] text-[#0F172A] text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span>Abrir carrito</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </article>
        </div>
      </section>
    </main>
  );
};
