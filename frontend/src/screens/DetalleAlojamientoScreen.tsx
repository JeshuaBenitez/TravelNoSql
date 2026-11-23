import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Check, Users } from 'lucide-react';
import { addCartItem, getAccommodation } from '../api/client';
import { accommodationImage, extrasLabels, typeLabel } from '../api/presentation';
import type { Accommodation } from '../api/types';
import { EngineTag, SafeMedia, StateFeedback } from '../components/MockupChrome';
import type { ScreenId, UiStateMode, ViewportMode } from '../data/mockupsData';

interface Props {
  viewport: ViewportMode;
  uiState: UiStateMode;
  accommodationId: string;
  onChangeUiState: (state: UiStateMode) => void;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (message: string) => void;
}

const DEMO_USER_ID = 'user-001';
type RequestState = 'loading' | 'success' | 'error';

function nightsBetween(checkIn: string, checkOut: string) {
  const difference = Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`);
  return Math.max(0, Math.round(difference / 86_400_000));
}

export const DetalleAlojamientoScreen = ({ viewport, accommodationId, onNavigate, onShowToast }: Props) => {
  const isMobile = viewport === 'mobile';
  const [item, setItem] = useState<Accommodation | null>(null);
  const [state, setState] = useState<RequestState>('loading');
  const [retryVersion, setRetryVersion] = useState(0);
  const [checkIn, setCheckIn] = useState('2026-12-10');
  const [checkOut, setCheckOut] = useState('2026-12-13');
  const [guests, setGuests] = useState(2);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setState('loading');
    getAccommodation(accommodationId)
      .then((data) => { if (active) { setItem(data); setGuests((value) => Math.min(value, data.capacity)); setState('success'); } })
      .catch(() => { if (active) setState('error'); });
    return () => { active = false; };
  }, [accommodationId, retryVersion]);

  const nights = nightsBetween(checkIn, checkOut);
  const subtotal = nights * (item?.pricePerNight ?? 0);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!item) return;
    if (nights < 1) { setFormError('La fecha de salida debe ser posterior a la entrada.'); return; }
    setSubmitting(true); setFormError(null);
    try {
      await addCartItem(DEMO_USER_ID, { accommodationId: item.id, checkIn, checkOut, guests });
      window.dispatchEvent(new Event('travelnosql:cart-changed'));
      onShowToast(`${item.name} se agregó a tu carrito temporal (expira en 1 hora).`);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'No fue posible agregar el alojamiento.');
    } finally { setSubmitting(false); }
  };

  if (state === 'loading') return <main className={isMobile ? 'px-4 py-6' : 'max-w-7xl mx-auto px-6 py-9'}><StateFeedback mode="loading" contextLabel="el detalle del alojamiento" /></main>;
  if (state === 'error' || !item) return <main className={isMobile ? 'px-4 py-6' : 'max-w-7xl mx-auto px-6 py-9'}><StateFeedback mode="error" contextLabel="el detalle del alojamiento" onRetry={() => setRetryVersion((value) => value + 1)} onReset={() => onNavigate('alojamientos')} /></main>;

  return (
    <main className={isMobile ? 'px-4 py-6 space-y-6' : 'max-w-7xl mx-auto px-6 py-9 space-y-6'}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <button type="button" onClick={() => onNavigate('alojamientos')} className="inline-flex items-center gap-1.5 font-semibold text-[#0F4C5C] hover:underline"><ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />Alojamientos</button>
          <span aria-hidden="true">/</span><span>{item.location.city}</span><span aria-hidden="true">/</span><span className="text-[#0F172A] font-medium">{item.name}</span>
        </div>
        <EngineTag engine="mongodb" label="MongoDB · Detalle flexible" />
      </div>

      <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-8 items-start'}`}>
        <div className={`${isMobile ? '' : 'col-span-7'} space-y-6`}>
          <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-slate-100"><SafeMedia src={accommodationImage(item.id, item.images)} alt={`${item.name} en ${item.location.city}`} className="w-full h-full object-cover" /></div>
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">{item.name}</h1>
            <p className="text-sm text-[#475569]">{item.location.city}, {item.location.country} · {typeLabel(item.type)} · Capacidad máxima <span className="tabular-nums font-medium text-[#0F172A]">{item.capacity} huéspedes</span> · {item.petsAllowed ? 'Mascotas permitidas' : 'No se permiten mascotas'}</p>
            <p className="text-sm text-[#334155] leading-relaxed">Cada alojamiento conserva atributos comunes y características particulares almacenadas en su documento MongoDB.</p>
          </div>
          <section aria-labelledby="amenities-heading" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 id="amenities-heading" className="text-base font-display font-bold">Servicios incluidos</h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">{item.amenities.map((amenity) => <li key={amenity} className="flex items-center gap-2 text-sm text-[#334155]"><Check className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" /><span>{amenity}</span></li>)}</ul>
          </section>
          <section aria-labelledby="extras-heading" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2"><h2 id="extras-heading" className="text-base font-display font-bold">Características especiales de este alojamiento</h2><span className="text-xs text-[#64748B]">Varían según el hospedaje</span></div>
            <dl className="divide-y divide-slate-100">{Object.entries(item.extras).map(([key, value]) => <div key={key} className="py-2.5 flex items-center justify-between gap-4 text-sm"><dt className="text-[#475569]">{extrasLabels[key] ?? key}</dt><dd className="font-semibold">{typeof value === 'boolean' ? (value ? 'Sí' : 'No') : String(value)}</dd></div>)}</dl>
          </section>
        </div>

        <aside className={`${isMobile ? '' : 'col-span-5 sticky top-24'} bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5`}>
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4"><div><span className="text-2xl font-display font-bold tabular-nums">${item.pricePerNight.toLocaleString('es-MX')} MXN</span><span className="text-xs text-[#64748B] ml-1">/ noche</span></div><span className="text-xs text-[#64748B]">Tarifa de ejemplo</span></div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div><label htmlFor="check-in" className="block text-xs font-semibold text-[#475569] mb-1.5">Fecha de entrada</label><div className="relative"><Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" /><input id="check-in" type="date" value={checkIn} onChange={(event) => setCheckIn(event.target.value)} className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] text-sm tabular-nums" required /></div></div>
              <div><label htmlFor="check-out" className="block text-xs font-semibold text-[#475569] mb-1.5">Fecha de salida</label><div className="relative"><Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" /><input id="check-out" type="date" value={checkOut} min={checkIn} onChange={(event) => setCheckOut(event.target.value)} className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] text-sm tabular-nums" required /></div></div>
            </div>
            <div><label htmlFor="guests-select" className="block text-xs font-semibold text-[#475569] mb-1.5">Huéspedes (1 a {item.capacity})</label><div className="relative"><Users className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" /><select id="guests-select" value={guests} onChange={(event) => setGuests(Number(event.target.value))} className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] bg-white text-sm">{Array.from({ length: item.capacity }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} {count === 1 ? 'huésped' : 'huéspedes'}</option>)}</select></div></div>
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 space-y-1.5 text-sm"><div className="flex items-center justify-between text-[#475569] tabular-nums"><span>{nights} noches × ${item.pricePerNight.toLocaleString('es-MX')} MXN</span><span>${subtotal.toLocaleString('es-MX')} MXN</span></div><div className="flex items-center justify-between font-bold pt-1.5 border-t border-[#E2E8F0] tabular-nums"><span>Subtotal estimado</span><span>${subtotal.toLocaleString('es-MX')} MXN</span></div></div>
            {formError ? <p role="alert" className="text-sm text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3">{formError}</p> : null}
            <button type="submit" disabled={submitting} className="w-full h-11 rounded-lg bg-[#E07A5F] hover:bg-[#C8644B] disabled:opacity-60 text-white text-sm font-semibold">{submitting ? 'Agregando…' : 'Agregar al carrito temporal'}</button>
          </form>
          <p className="text-xs text-[#64748B] leading-relaxed">Tu selección se guarda temporalmente durante 1 hora. Demostración académica: no realiza reservas ni cobra pagos reales.</p>
        </aside>
      </div>
    </main>
  );
};
