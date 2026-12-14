import { useEffect, useState } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { getAccommodations } from '../api/client';
import { accommodationImage, extrasLabels, typeLabel } from '../api/presentation';
import type { Accommodation, AccommodationListResponse } from '../api/types';
import { EngineTag, SafeMedia, StateFeedback } from '../components/MockupChrome';
import type { ScreenId, UiStateMode, ViewportMode } from '../data/mockupsData';

interface Props {
  viewport: ViewportMode;
  uiState: UiStateMode;
  onChangeUiState: (state: UiStateMode) => void;
  onNavigate: (screen: ScreenId, accommodationId?: string) => void;
}

type RequestState = 'loading' | 'success' | 'error';
const LIMIT = 6;

function formatExtraPreview(extras: Accommodation['extras']) {
  return Object.entries(extras).map(([key, value]) => {
    const label = extrasLabels[key] ?? key;
    if (typeof value === 'boolean') return value ? label : `Sin ${label.toLowerCase()}`;
    return `${label}: ${String(value)}`;
  }).join(' · ');
}

export const AlojamientosScreen = ({ viewport, onNavigate }: Props) => {
  const isMobile = viewport === 'mobile';
  const [cityFilter, setCityFilter] = useState('all');
  const [maxPrice, setMaxPrice] = useState('3500');
  const [minCapacity, setMinCapacity] = useState('1');
  const [petsOnly, setPetsOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(true);
  const [page, setPage] = useState(1);
  const [queryVersion, setQueryVersion] = useState(0);
  const [state, setState] = useState<RequestState>('loading');
  const [result, setResult] = useState<AccommodationListResponse>({ items: [], page: 1, limit: LIMIT, total: 0 });

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
    if (cityFilter !== 'all') params.set('city', cityFilter);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minCapacity) params.set('minCapacity', minCapacity);
    if (petsOnly) params.set('petsAllowed', 'true');
    setState('loading');
    getAccommodations(params)
      .then((data) => { if (!controller.signal.aborted) { setResult(data); setState('success'); } })
      .catch(() => { if (!controller.signal.aborted) setState('error'); });
    return () => controller.abort();
  }, [page, queryVersion]);

  const applyFilters = () => { setPage(1); setQueryVersion((value) => value + 1); };
  const resetFilters = () => {
    setCityFilter('all'); setMaxPrice('3500'); setMinCapacity('1'); setPetsOnly(false); setPage(1); setQueryVersion((value) => value + 1);
  };
  const totalPages = Math.max(1, Math.ceil(result.total / LIMIT));
  const firstResult = result.total === 0 ? 0 : (result.page - 1) * result.limit + 1;
  const lastResult = Math.min(result.page * result.limit, result.total);

  return (
    <main className={isMobile ? 'px-4 py-6 space-y-5' : 'max-w-7xl mx-auto px-6 py-9 space-y-7'}>
      <div className="space-y-2">
        <EngineTag engine="mongodb" label="MongoDB · Catálogo documental" />
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">Catálogo de alojamientos</h1>
        <p className="text-sm text-[#475569]">Descubre hospedajes con características y comodidades adaptadas a cada tipo de estancia.</p>
      </div>

      <section aria-label="Filtros de catálogo" className="bg-white border border-[#E2E8F0] rounded-xl p-4">
        {isMobile ? (
          <button type="button" onClick={() => setMobileFiltersOpen((open) => !open)} className="w-full flex items-center justify-between py-1 text-sm font-semibold text-[#0F172A]">
            <span className="inline-flex items-center gap-2"><SlidersHorizontal className="w-4 h-4 text-[#0F4C5C]" aria-hidden="true" />Filtros (Ciudad, Precio, Mascotas)</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${mobileFiltersOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        ) : null}
        {(!isMobile || mobileFiltersOpen) ? (
          <div className={isMobile ? 'mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 gap-3.5' : 'grid grid-cols-12 gap-4 items-end'}>
            <div className={isMobile ? '' : 'col-span-3'}>
              <label htmlFor="filter-city" className="block text-xs font-semibold text-[#475569] mb-1.5">Ciudad</label>
              <select id="filter-city" value={cityFilter} onChange={(event) => setCityFilter(event.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A]">
                <option value="all">Todas las ciudades</option><option value="Orizaba">Orizaba</option><option value="Puebla">Puebla</option><option value="Veracruz">Veracruz</option>
              </select>
            </div>
            <div className={isMobile ? '' : 'col-span-2'}>
              <label htmlFor="filter-price" className="block text-xs font-semibold text-[#475569] mb-1.5">Precio máximo (MXN)</label>
              <input id="filter-price" type="number" min="0" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm tabular-nums" />
            </div>
            <div className={isMobile ? '' : 'col-span-2'}>
              <label htmlFor="filter-capacity" className="block text-xs font-semibold text-[#475569] mb-1.5">Capacidad mínima</label>
              <select id="filter-capacity" value={minCapacity} onChange={(event) => setMinCapacity(event.target.value)} className="w-full h-10 px-3 rounded-lg border border-[#CBD5E1] bg-white text-sm">
                <option value="1">1+ huésped</option><option value="2">2+ huéspedes</option><option value="4">4+ huéspedes</option><option value="6">6+ huéspedes</option>
              </select>
            </div>
            <div className={`${isMobile ? '' : 'col-span-3'} flex items-center h-10`}>
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm font-medium"><input type="checkbox" checked={petsOnly} onChange={(event) => setPetsOnly(event.target.checked)} className="w-4 h-4 accent-[#0F4C5C]" />Solo acepta mascotas</label>
            </div>
            <div className={isMobile ? 'grid grid-cols-2 gap-2 pt-1' : 'col-span-2 flex items-center justify-end gap-2'}>
              <button type="button" onClick={resetFilters} className="h-10 px-3 rounded-lg border border-[#CBD5E1] text-sm font-medium text-[#475569] hover:bg-slate-50">Limpiar</button>
              <button type="button" onClick={applyFilters} className="h-10 px-4 rounded-lg bg-[#0F4C5C] hover:bg-[#16697A] text-white text-sm font-semibold">Filtrar</button>
            </div>
          </div>
        ) : null}
      </section>

      {state === 'loading' ? <StateFeedback mode="loading" contextLabel="los alojamientos" /> : null}
      {state === 'error' ? <StateFeedback mode="error" contextLabel="los alojamientos" onRetry={() => setQueryVersion((value) => value + 1)} /> : null}
      {state === 'success' && result.items.length === 0 ? <StateFeedback mode="empty" contextLabel="los alojamientos" emptyTitle="Sin coincidencias en el catálogo" emptyDescription="Prueba limpiando los filtros actuales para volver a ver todos los alojamientos disponibles." onReset={resetFilters} /> : null}
      {state === 'success' && result.items.length > 0 ? (
        <>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-5' : 'grid-cols-3 gap-6'}`}>
            {result.items.map((item) => (
              <article key={item.id} className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col justify-between hover:border-[#CBD5E1] transition-colors">
                <div>
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden"><SafeMedia src={accommodationImage(item.id, item.images)} alt={`${item.name} en ${item.location.city}, ${item.location.country}`} className="w-full h-full object-cover" /></div>
                  <div className="p-5 space-y-3">
                    <div><h2 className="text-lg font-display font-bold text-[#0F172A] leading-snug">{item.name}</h2><p className="text-xs text-[#475569] mt-0.5">{item.location.city}, {item.location.country} · {typeLabel(item.type)}</p></div>
                    <div className="flex items-baseline justify-between pt-1"><p className="text-lg font-bold tabular-nums">${item.pricePerNight.toLocaleString('es-MX')} <span className="text-xs font-normal text-[#64748B]">MXN / noche</span></p><span className="text-xs text-[#475569]">Hasta {item.capacity} huéspedes</span></div>
                    <p className="text-xs text-[#475569]">{item.petsAllowed ? 'Mascotas permitidas' : 'No se permiten mascotas'}</p>
                    <div className="pt-3 border-t border-slate-100"><p className="text-[11px] font-semibold text-[#0F4C5C] mb-1">Características destacadas</p><p className="text-xs text-[#334155] leading-relaxed">{formatExtraPreview(item.extras)}</p></div>
                  </div>
                </div>
                <div className="px-5 pb-5"><button type="button" onClick={() => onNavigate('detalle', item.id)} className="w-full h-11 rounded-lg bg-[#0F4C5C] hover:bg-[#16697A] text-white text-sm font-semibold">Ver detalle</button></div>
              </article>
            ))}
          </div>
          <nav aria-label="Paginación de resultados" className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0] text-xs text-[#475569]">
            <span className="tabular-nums">Mostrando {firstResult}–{lastResult} de {result.total} resultados · Página {result.page} de {totalPages}</span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white disabled:bg-slate-50 disabled:text-slate-400"><ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />Anterior</button>
              <span className="px-3 py-1.5 rounded-lg bg-[#0F4C5C] text-white font-semibold tabular-nums">{page}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD5E1] bg-white disabled:bg-slate-50 disabled:text-slate-400">Siguiente<ChevronRight className="w-3.5 h-3.5" aria-hidden="true" /></button>
            </div>
          </nav>
        </>
      ) : null}
    </main>
  );
};
