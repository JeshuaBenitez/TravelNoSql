import React, { useState } from 'react';
import { ArrowLeft, Calendar, Check, Users } from 'lucide-react';
import {
  EXTRAS_LABELS,
  MOCK_ACCOMMODATIONS,
  ScreenId,
  UiStateMode,
  ViewportMode,
} from '../data/mockupsData';
import { EngineTag, SafeMedia, StateFeedback } from '../components/MockupChrome';

interface DetalleScreenProps {
  viewport: ViewportMode;
  uiState: UiStateMode;
  accommodationId: string;
  onChangeUiState: (state: UiStateMode) => void;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (message: string) => void;
}

export const DetalleAlojamientoScreen: React.FC<DetalleScreenProps> = ({
  viewport,
  uiState,
  accommodationId,
  onChangeUiState,
  onNavigate,
  onShowToast,
}) => {
  const isMobile = viewport === 'mobile';
  const item =
    MOCK_ACCOMMODATIONS.find((a) => a.id === accommodationId) ?? MOCK_ACCOMMODATIONS[0];

  const [checkIn, setCheckIn] = useState('2026-12-10');
  const [checkOut, setCheckOut] = useState('2026-12-13');
  const [guests, setGuests] = useState(2);

  const nights = 3;
  const subtotal = nights * item.pricePerNight;

  if (uiState !== 'normal') {
    return (
      <main className={`${isMobile ? 'px-4 py-6' : 'max-w-7xl mx-auto px-6 py-9'}`}>
        <StateFeedback
          mode={uiState}
          contextLabel={`el detalle de ${item.name}`}
          emptyTitle="Alojamiento no disponible"
          emptyDescription="El alojamiento que buscas no se encuentra disponible en este momento."
          onRetry={() => onChangeUiState('normal')}
          onReset={() => onNavigate('alojamientos')}
        />
      </main>
    );
  }

  return (
    <main className={`${isMobile ? 'px-4 py-6 space-y-6' : 'max-w-7xl mx-auto px-6 py-9 space-y-6'}`}>
      {/* Breadcrumb + insignia educativa discreta */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#475569]">
          <button
            type="button"
            onClick={() => onNavigate('alojamientos')}
            className="inline-flex items-center gap-1.5 font-semibold text-[#0F4C5C] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Alojamientos</span>
          </button>
          <span aria-hidden="true">/</span>
          <span>{item.location.city}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#0F172A] font-medium">{item.name}</span>
        </div>

        <EngineTag engine="mongodb" label="MongoDB · Detalle flexible" />
      </div>

      <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-8 items-start'}`}>
        {/* Columna izquierda */}
        <div className={`${isMobile ? '' : 'col-span-7'} space-y-6`}>
          <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-slate-100">
            <SafeMedia
              src={item.images[0]}
              alt={`${item.name} en ${item.location.city}`}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
              {item.name}
            </h1>
            <p className="text-sm text-[#475569]">
              {item.location.city}, {item.location.country} · {item.typeLabel} · Capacidad máxima{' '}
              <span className="tabular-nums font-medium text-[#0F172A]">{item.capacity} huéspedes</span> ·{' '}
              {item.petsAllowed ? 'Mascotas permitidas' : 'No se permiten mascotas'}
            </p>
            <p className="text-sm text-[#334155] leading-relaxed">{item.description}</p>
          </div>

          {/* Amenidades base */}
          <section aria-labelledby="amenities-heading" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 id="amenities-heading" className="text-base font-display font-bold text-[#0F172A]">
              Servicios incluidos
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {item.amenities.map((amenity) => (
                <li key={amenity} className="flex items-center gap-2 text-sm text-[#334155]">
                  <Check className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
                  <span>{amenity}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Características particulares del alojamiento */}
          <section aria-labelledby="extras-heading" className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="extras-heading" className="text-base font-display font-bold text-[#0F172A]">
                Características especiales de este alojamiento
              </h2>
              <span className="text-xs text-[#64748B]">Varían según el tipo de hospedaje</span>
            </div>

            <dl className="divide-y divide-slate-100">
              {Object.entries(item.extras).map(([key, value]) => (
                <div key={key} className="py-2.5 flex items-center justify-between gap-4 text-sm">
                  <dt className="text-[#475569]">{EXTRAS_LABELS[key] ?? key}</dt>
                  <dd className="font-semibold text-[#0F172A]">
                    {typeof value === 'boolean' ? (value ? 'Sí' : 'No') : String(value)}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {/* Columna derecha: Formulario de estancia para carrito temporal */}
        <aside className={`${isMobile ? '' : 'col-span-5 sticky top-24'} bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5`}>
          <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
            <div>
              <span className="text-2xl font-display font-bold text-[#0F172A] tabular-nums">
                ${item.pricePerNight.toLocaleString('es-MX')} MXN
              </span>
              <span className="text-xs text-[#64748B] ml-1">/ noche</span>
            </div>
            <span className="text-xs text-[#64748B]">Tarifa de ejemplo</span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onShowToast(
                `${item.name} se agregó a tu carrito temporal (expira en 1 hora).`,
              );
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="check-in" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Fecha de entrada
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" />
                  <input
                    id="check-in"
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] text-sm text-[#0F172A] tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="check-out" className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Fecha de salida
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" />
                  <input
                    id="check-out"
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] text-sm text-[#0F172A] tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="guests-select" className="block text-xs font-semibold text-[#475569] mb-1.5">
                Huéspedes (1 a {item.capacity})
              </label>
              <div className="relative">
                <Users className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" />
                <select
                  id="guests-select"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                >
                  {Array.from({ length: item.capacity }, (_, i) => i + 1).map((count) => (
                    <option key={count} value={count}>
                      {count} {count === 1 ? 'huésped' : 'huéspedes'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-[#475569] tabular-nums">
                <span>
                  {nights} noches × ${item.pricePerNight.toLocaleString('es-MX')} MXN
                </span>
                <span>${subtotal.toLocaleString('es-MX')} MXN</span>
              </div>
              <div className="flex items-center justify-between font-bold text-[#0F172A] pt-1.5 border-t border-[#E2E8F0] tabular-nums">
                <span>Subtotal estimado</span>
                <span>${subtotal.toLocaleString('es-MX')} MXN</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-lg bg-[#E07A5F] hover:bg-[#C8644B] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Agregar al carrito temporal
            </button>
          </form>

          <p className="text-xs text-[#64748B] leading-relaxed">
            Tu selección se guarda temporalmente durante 1 hora. Demostración académica: no realiza reservas ni cobra pagos reales.
          </p>
        </aside>
      </div>
    </main>
  );
};
