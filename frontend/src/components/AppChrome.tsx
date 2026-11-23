import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Menu,
  RefreshCw,
  SearchX,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { ScreenId, UiStateMode, ViewportMode } from '../uiTypes';

interface ChromeProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  viewport: ViewportMode;
  cartCount: number;
}

const NAV_ITEMS: { id: ScreenId; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'alojamientos', label: 'Alojamientos' },
  { id: 'recomendaciones', label: 'Recomendaciones' },
  { id: 'carrito', label: 'Carrito' },
];

export const DemoBanner: React.FC<{ viewport: ViewportMode }> = ({ viewport }) => (
  <div
    role="region"
    aria-label="Aviso de demostración académica"
    className="bg-[#FFFBEB] border-b border-[#FDE68A] text-[#92400E] text-xs font-medium px-4 py-2 text-center"
  >
    {viewport === 'mobile' ? (
      <span>Demostración académica · Sin pagos ni reservas reales</span>
    ) : (
      <span>
        Demostración académica de TravelNoSQL · Datos de ejemplo · Sin pagos ni reservas reales
      </span>
    )}
  </div>
);

export const TopNavbar: React.FC<ChromeProps> = ({
  activeScreen,
  onNavigate,
  viewport,
  cartCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavActive = (id: ScreenId) =>
    activeScreen === id || (activeScreen === 'detalle' && id === 'alojamientos');

  if (viewport === 'mobile') {
    return (
      <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
        <div className="flex items-center justify-between px-4 h-14">
          <button
            type="button"
            onClick={() => {
              onNavigate('inicio');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2 text-[#0F4C5C] font-display font-bold text-lg tracking-tight whitespace-nowrap shrink-0"
          >
            <Compass className="w-5 h-5 stroke-[2.2]" aria-hidden="true" />
            <span>TravelNoSQL</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onNavigate('carrito');
                setMobileMenuOpen(false);
              }}
              aria-label={`Abrir carrito temporal con ${cartCount} alojamiento`}
              className="relative inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[#E07A5F] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Abrir menú de navegación"
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E8F0] text-[#0F172A] hover:bg-slate-50"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="Navegación móvil"
            className="border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-1"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-colors ${
                    active
                      ? 'bg-[#0F4C5C]/10 text-[#0F4C5C] font-semibold'
                      : 'text-[#475569] hover:bg-slate-50 hover:text-[#0F172A]'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'carrito' && cartCount > 0 ? ` (${cartCount})` : ''}
                  </span>
                </button>
              );
            })}
            <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between px-3 text-xs text-[#64748B]">
              <span>Sesión de demostración</span>
              <span className="font-medium text-[#0F172A]">Viajero Demo</span>
            </div>
          </nav>
        )}
      </header>
    );
  }

  return (
    <header className="bg-white border-b border-[#E2E8F0] sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-6 h-[70px] flex items-center justify-between gap-8">
        {/* Zona 1: Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="flex items-center gap-2 text-[#0F4C5C] font-display font-bold text-xl tracking-tight whitespace-nowrap shrink-0"
        >
          <Compass className="w-6 h-6 stroke-[2.2]" aria-hidden="true" />
          <span>TravelNoSQL</span>
        </button>

        {/* Zona 2: 4 enlaces principales en una línea */}
        <nav aria-label="Navegación principal" className="flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = isNavActive(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#0F4C5C] font-semibold' : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {item.id === 'carrito' && cartCount > 0 ? ` (${cartCount})` : ''}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-0.5 bg-[#0F4C5C] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zona 3: Acceso al carrito / perfil demo */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('carrito')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs font-medium text-[#0F172A] hover:border-[#CBD5E1] transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#0F4C5C]" aria-hidden="true" />
            <span>Viajero Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export const EngineTag: React.FC<{
  engine: 'mongodb' | 'neo4j' | 'valkey';
  label: string;
}> = ({ engine, label }) => {
  const styles = {
    mongodb: 'bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]/80',
    neo4j: 'bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]/80',
    valkey: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]/80',
  }[engine];

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[11px] font-medium tracking-tight whitespace-nowrap shrink-0 ${styles}`}
    >
      {label}
    </span>
  );
};

export const SafeMedia: React.FC<{
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}> = ({ src, alt, className = '', loading = 'lazy' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-4 text-center ${className}`}
      >
        <Compass className="w-8 h-8 mb-2 text-[#0F4C5C]/60" aria-hidden="true" />
        <span className="text-xs font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const StateFeedback: React.FC<{
  mode: Exclude<UiStateMode, 'normal'>;
  contextLabel: string;
  emptyTitle?: string;
  emptyDescription?: string;
  onRetry?: () => void;
  onReset?: () => void;
}> = ({ mode, contextLabel, emptyTitle, emptyDescription, onRetry, onReset }) => {
  if (mode === 'loading') {
    return (
      <div aria-live="polite" className="space-y-4 py-4">
        <div className="flex items-center gap-2.5 text-sm text-[#475569] font-medium">
          <RefreshCw className="w-4 h-4 animate-spin text-[#0F4C5C]" aria-hidden="true" />
          <span>Cargando {contextLabel}...</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden p-4 space-y-3"
            >
              <div className="h-44 bg-slate-200/80 rounded-lg animate-pulse" />
              <div className="h-5 w-2/3 bg-slate-200/80 rounded animate-pulse" />
              <div className="h-4 w-1/2 bg-slate-100 rounded animate-pulse" />
              <div className="h-9 w-full bg-slate-100 rounded-lg animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === 'error') {
    return (
      <div
        role="alert"
        className="bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-8 text-center max-w-xl mx-auto my-6"
      >
        <div className="w-11 h-11 rounded-full bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center mx-auto mb-3">
          <AlertTriangle className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="text-lg font-semibold text-[#7F1D1D]">
          No pudimos cargar {contextLabel}
        </h3>
        <p className="text-sm text-[#991B1B] mt-1.5">
          Ocurrió un inconveniente temporal al obtener la información. Por favor, inténtalo nuevamente en unos segundos.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-sm font-medium hover:bg-[#991B1B] transition-colors whitespace-nowrap"
        >
          <RefreshCw className="w-4 h-4" aria-hidden="true" />
          <span>Reintentar</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center max-w-xl mx-auto my-6">
      <div className="w-12 h-12 rounded-full bg-slate-100 text-[#475569] flex items-center justify-center mx-auto mb-3">
        <SearchX className="w-6 h-6" aria-hidden="true" />
      </div>
      <h3 className="text-lg font-semibold text-[#0F172A]">
        {emptyTitle ?? 'Sin resultados disponibles'}
      </h3>
      <p className="text-sm text-[#475569] mt-1.5">
        {emptyDescription ??
          'No encontramos coincidencias con los criterios seleccionados.'}
      </p>
      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0F4C5C] text-white text-sm font-medium hover:bg-[#16697A] transition-colors whitespace-nowrap"
        >
          <span>Restablecer búsqueda</span>
        </button>
      )}
    </div>
  );
};

export const AccessibleToast: React.FC<{
  message: string;
  onClose: () => void;
}> = ({ message, onClose }) => (
  <div
    role="status"
    aria-live="polite"
    className="fixed bottom-5 right-5 z-40 max-w-sm bg-[#065F46] text-white px-4 py-3 rounded-xl shadow-lg flex items-center gap-3"
  >
    <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" aria-hidden="true" />
    <span className="text-sm font-medium">{message}</span>
    <button
      type="button"
      onClick={onClose}
      aria-label="Cerrar aviso"
      className="ml-auto p-1 rounded hover:bg-white/10"
    >
      <X className="w-4 h-4" />
    </button>
  </div>
);

export const AppFooter: React.FC<{
  onNavigate: (screen: ScreenId) => void;
  viewport: ViewportMode;
}> = ({ onNavigate, viewport }) => (
  <footer className="bg-white border-t border-[#E2E8F0] mt-14">
    <div
      className={`max-w-7xl mx-auto px-6 py-8 flex ${
        viewport === 'mobile' ? 'flex-col gap-5' : 'flex-row items-center justify-between gap-6'
      }`}
    >
      <div>
        <div className="flex items-center gap-2 text-[#0F4C5C] font-display font-bold text-base">
          <Compass className="w-4 h-4" aria-hidden="true" />
          <span>TravelNoSQL</span>
        </div>
        <p className="text-xs text-[#64748B] mt-1 max-w-md">
          Demostración académica de viajes impulsada por MongoDB, Neo4j y Valkey. Los precios y alojamientos son de ejemplo; no procesa pagos ni reservas reales.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#475569]">
        <button type="button" onClick={() => onNavigate('alojamientos')} className="hover:text-[#0F4C5C]">
          Alojamientos
        </button>
        <button type="button" onClick={() => onNavigate('recomendaciones')} className="hover:text-[#0F4C5C]">
          Recomendaciones
        </button>
        <button type="button" onClick={() => onNavigate('carrito')} className="hover:text-[#0F4C5C]">
          Carrito temporal
        </button>
      </div>
    </div>
  </footer>
);
