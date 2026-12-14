import React, { useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import {
  EXTRAS_LABELS,
  MOCK_ACCOMMODATIONS,
  MockAccommodation,
  ScreenId,
  UiStateMode,
  ViewportMode,
} from '../data/mockupsData';
import { EngineTag, SafeMedia, StateFeedback } from '../components/MockupChrome';

interface AlojamientosScreenProps {
  viewport: ViewportMode;
  uiState: UiStateMode;
  onChangeUiState: (state: UiStateMode) => void;
  onNavigate: (screen: ScreenId, accommodationId?: string) => void;
}

const formatExtraPreview = (extras: MockAccommodation['extras']): string => {
  return Object.entries(extras)
    .map(([key, value]) => {
      const label = EXTRAS_LABELS[key] ?? key;
      if (typeof value === 'boolean') {
        return value ? label : `Sin ${label.toLowerCase()}`;
      }
      return `${label}: ${value}`;
    })
    .join(' · ');
};

export const AlojamientosScreen: React.FC<AlojamientosScreenProps> = ({
  viewport,
  uiState,
  onChangeUiState,
  onNavigate,
}) => {
  const isMobile = viewport === 'mobile';
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [maxPrice, setMaxPrice] = useState<string>('3500');
  const [minCapacity, setMinCapacity] = useState<string>('1');
  const [petsOnly, setPetsOnly] = useState<boolean>(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(true);

  const filtered = MOCK_ACCOMMODATIONS.filter((item) => {
    if (cityFilter !== 'all' && item.location.city !== cityFilter) return false;
    if (maxPrice && item.pricePerNight > Number(maxPrice)) return false;
    if (minCapacity && item.capacity < Number(minCapacity)) return false;
    if (petsOnly && !item.petsAllowed) return false;
    return true;
  });

  const resetFilters = () => {
    setCityFilter('all');
    setMaxPrice('3500');
    setMinCapacity('1');
    setPetsOnly(false);
    onChangeUiState('normal');
  };

  return (
    <main className={`${isMobile ? 'px-4 py-6 space-y-5' : 'max-w-7xl mx-auto px-6 py-9 space-y-7'}`}>
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div className="space-y-2">
          <EngineTag engine="mongodb" label="MongoDB · Catálogo documental" />
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
            Catálogo de alojamientos
          </h1>
          <p className="text-sm text-[#475569]">
            Descubre cabañas, villas y lofts con características y comodidades adaptadas a cada tipo de estancia.
          </p>
        </div>
      </div>

      {/* Barra de filtros */}
      <section aria-label="Filtros de catálogo" className="bg-white border border-[#E2E8F0] rounded-xl p-4">
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="w-full flex items-center justify-between py-1 text-sm font-semibold text-[#0F172A]"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#0F4C5C]" aria-hidden="true" />
              Filtros (Ciudad, Precio, Mascotas)
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${mobileFiltersOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}

        {(!isMobile || mobileFiltersOpen) && (
          <div
            className={`${
              isMobile ? 'mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 gap-3.5' : 'grid grid-cols-12 gap-4 items-end'
            }`}
          >
            <div className={isMobile ? '' : 'col-span-3'}>
              <label htmlFor="filter-city" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Ciudad
              </label>
              <select
                id="filter-city"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                <option value="all">Todas las ciudades</option>
                <option value="Orizaba">Orizaba</option>
                <option value="Tulum">Tulum</option>
                <option value="Oaxaca">Oaxaca</option>
              </select>
            </div>

            <div className={isMobile ? '' : 'col-span-2'}>
              <label htmlFor="filter-price" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Precio máximo (MXN)
              </label>
              <input
                id="filter-price"
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A] tabular-nums"
              />
            </div>

            <div className={isMobile ? '' : 'col-span-2'}>
              <label htmlFor="filter-capacity" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Capacidad mínima
              </label>
              <select
                id="filter-capacity"
                value={minCapacity}
                onChange={(e) => setMinCapacity(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                <option value="1">1+ huésped</option>
                <option value="2">2+ huéspedes</option>
                <option value="4">4+ huéspedes</option>
                <option value="6">6+ huéspedes</option>
              </select>
            </div>

            <div className={`${isMobile ? '' : 'col-span-3'} flex items-center h-10`}>
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm font-medium text-[#0F172A]">
                <input
                  type="checkbox"
                  checked={petsOnly}
                  onChange={(e) => setPetsOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#0F4C5C] rounded"
                />
                <span>Solo acepta mascotas</span>
              </label>
            </div>

            <div className={`${isMobile ? 'grid grid-cols-2 gap-2 pt-1' : 'col-span-2 flex items-center justify-end gap-2'}`}>
              <button
                type="button"
                onClick={resetFilters}
                className="h-10 px-3 rounded-lg border border-[#CBD5E1] text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-slate-50 whitespace-nowrap"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => onChangeUiState('normal')}
                className="h-10 px-4 rounded-lg bg-[#0F4C5C] hover:bg-[#16697A] text-white text-sm font-semibold whitespace-nowrap"
              >
                Filtrar
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Estados o grid de resultados */}
      {uiState !== 'normal' ? (
        <StateFeedback
          mode={uiState}
          contextLabel="los alojamientos"
          emptyTitle="Sin alojamientos con esos filtros"
          emptyDescription="Ningún hospedaje coincide con los criterios seleccionados. Ajusta precio máximo, ciudad o mascotas."
          onRetry={() => onChangeUiState('normal')}
          onReset={resetFilters}
        />
      ) : filtered.length === 0 ? (
        <StateFeedback
          mode="empty"
          contextLabel="los alojamientos"
          emptyTitle="Sin coincidencias en el catálogo"
          emptyDescription="Prueba limpiando los filtros actuales para volver a ver todos los alojamientos disponibles."
          onReset={resetFilters}
        />
      ) : (
        <>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-5' : 'grid-cols-3 gap-6'}`}>
            {filtered.map((item) => (
              <article
                key={item.id}
                className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#CBD5E1] transition-colors"
              >
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <SafeMedia
                      src={item.images[0]}
                      alt={`${item.name} en ${item.location.city}, ${item.location.country}`}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h2 className="text-lg font-display font-bold text-[#0F172A] leading-snug">
                        {item.name}
                      </h2>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {item.location.city}, {item.location.country} · {item.typeLabel}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between pt-1">
                      <p className="text-lg font-bold text-[#0F172A] tabular-nums">
                        ${item.pricePerNight.toLocaleString('es-MX')}{' '}
                        <span className="text-xs font-normal text-[#64748B]">MXN / noche</span>
                      </p>
                      <span className="text-xs text-[#475569] tabular-nums">
                        Hasta {item.capacity} huéspedes
                      </span>
                    </div>

                    <p className="text-xs text-[#475569]">
                      {item.petsAllowed ? 'Mascotas permitidas' : 'No se permiten mascotas'}
                    </p>

                    <div className="pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-semibold text-[#0F4C5C] mb-1">
                        Características destacadas
                      </p>
                      <p className="text-xs text-[#334155] leading-relaxed">
                        {formatExtraPreview(item.extras)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <button
                    type="button"
                    onClick={() => onNavigate('detalle', item.id)}
                    className="w-full h-11 rounded-lg bg-[#0F4C5C] hover:bg-[#16697A] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                  >
                    Ver detalle
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Paginación */}
          <nav
            aria-label="Paginación de resultados"
            className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0] text-xs text-[#475569]"
          >
            <span className="tabular-nums">
              Mostrando 1–{filtered.length} de 6 resultados · Página 1 de 2
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-slate-50 text-slate-400 cursor-not-allowed"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Anterior</span>
              </button>
              <span className="px-3 py-1.5 rounded-lg bg-[#0F4C5C] text-white font-semibold tabular-nums">
                1
              </span>
              <button
                type="button"
                className="px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-slate-50 tabular-nums"
              >
                2
              </button>
              <button
                type="button"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-slate-50"
              >
                <span>Siguiente</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </nav>
        </>
      )}
    </main>
  );
};
