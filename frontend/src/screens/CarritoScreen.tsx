import { useEffect, useState } from 'react';
import { Clock, Info, Trash2 } from 'lucide-react';
import { clearCart, getCart, removeCartItem } from '../api/client';
import { accommodationImage } from '../api/presentation';
import type { CartResponse } from '../api/types';
import { EngineTag, SafeMedia, StateFeedback } from '../components/MockupChrome';
import type { ScreenId, UiStateMode, ViewportMode } from '../data/mockupsData';

interface Props {
  viewport: ViewportMode;
  uiState: UiStateMode;
  onChangeUiState: (state: UiStateMode) => void;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (message: string) => void;
}

const DEMO_USER_ID = 'user-001';
type RequestState = 'loading' | 'success' | 'error';

export const CarritoScreen = ({ viewport, onNavigate, onShowToast }: Props) => {
  const isMobile = viewport === 'mobile';
  const [response, setResponse] = useState<CartResponse | null>(null);
  const [state, setState] = useState<RequestState>('loading');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [pendingItemId, setPendingItemId] = useState<string | null>(null);

  const loadCart = async () => {
    setState('loading');
    try { setResponse(await getCart(DEMO_USER_ID)); setState('success'); }
    catch { setState('error'); }
  };

  useEffect(() => { void loadCart(); }, []);
  useEffect(() => {
    if (!response || response.ttlSeconds <= 0) return;
    const timer = window.setInterval(() => setResponse((current) => current ? { ...current, ttlSeconds: Math.max(0, current.ttlSeconds - 1) } : current), 1000);
    return () => window.clearInterval(timer);
  }, [response?.cart.updatedAt]);

  const handleRemoveItem = async (itemId: string) => {
    setPendingItemId(itemId);
    try {
      const updated = await removeCartItem(DEMO_USER_ID, itemId);
      setResponse(updated); window.dispatchEvent(new Event('travelnosql:cart-changed'));
      onShowToast('Alojamiento eliminado · Tiempo de expiración renovado a 1 hora.');
    } catch (error) { onShowToast(error instanceof Error ? error.message : 'No fue posible eliminar el alojamiento.'); }
    finally { setPendingItemId(null); }
  };

  const handleClearCart = async () => {
    try {
      await clearCart(DEMO_USER_ID);
      setResponse({ cart: { userId: DEMO_USER_ID, items: [], total: 0, currency: 'MXN', updatedAt: new Date().toISOString() }, ttlSeconds: 0 });
      setConfirmClearOpen(false); window.dispatchEvent(new Event('travelnosql:cart-changed')); onShowToast('Carrito temporal vaciado correctamente.');
    } catch (error) { onShowToast(error instanceof Error ? error.message : 'No fue posible vaciar el carrito.'); }
  };

  const items = response?.cart.items ?? [];
  const total = response?.cart.total ?? 0;
  const ttlSeconds = response?.ttlSeconds ?? 0;
  const ttlMinutes = Math.floor(ttlSeconds / 60);
  const ttlRemSec = ttlSeconds % 60;
  const ttlProgressPct = Math.min(100, Math.round((ttlSeconds / 3600) * 100));

  return (
    <main className={isMobile ? 'px-4 py-6 pb-28 space-y-5' : 'max-w-7xl mx-auto px-6 py-9 space-y-7'}>
      <div className="space-y-2"><EngineTag engine="valkey" label="Valkey · Carrito temporal" /><h1 className="text-2xl sm:text-3xl font-display font-bold">Carrito temporal de reservaciones</h1><p className="text-sm text-[#475569]">Revisa los alojamientos guardados antes de que expire tu sesión temporal.</p></div>
      {state === 'loading' ? <StateFeedback mode="loading" contextLabel="tu carrito temporal" /> : null}
      {state === 'error' ? <StateFeedback mode="error" contextLabel="tu carrito temporal" onRetry={() => void loadCart()} /> : null}
      {state === 'success' && items.length === 0 ? <StateFeedback mode="empty" contextLabel="tu carrito temporal" emptyTitle="Tu carrito temporal está vacío o ha expirado" emptyDescription="Los alojamientos guardados expiran automáticamente después de 1 hora. Explora el catálogo para agregar una estancia." onReset={() => onNavigate('alojamientos')} /> : null}
      {state === 'success' && items.length > 0 ? (
        <>
          <section aria-label="Tiempo restante del carrito temporal" className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-4 sm:p-5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div className="flex items-center gap-2.5 text-[#92400E]"><Clock className="w-5 h-5 shrink-0" aria-hidden="true" /><p className="text-sm font-semibold tabular-nums">Tu selección expira en {ttlMinutes} min {String(ttlRemSec).padStart(2, '0')} seg</p></div><span className="text-xs text-[#92400E] font-medium">Vigencia temporal de 1 hora</span></div>
            <div className="w-full h-2 rounded-full bg-[#FDE68A]/70 overflow-hidden"><div className="h-full bg-[#B45309] rounded-full transition-all" style={{ width: `${ttlProgressPct}%` }} /></div>
            <p className="text-xs text-[#92400E]">Consultar esta página no reinicia el contador; agregar o quitar alojamientos renueva el tiempo a 1 hora completa.</p>
          </section>
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-5' : 'grid-cols-12 gap-7 items-start'}`}>
            <section aria-label="Artículos en el carrito" className={`${isMobile ? '' : 'col-span-8'} space-y-4`}>
              {items.map((item) => <article key={item.itemId} className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-4 sm:items-center"><div className="w-full sm:w-32 h-36 sm:h-24 rounded-lg overflow-hidden bg-slate-100 shrink-0"><SafeMedia src={accommodationImage(item.accommodationId)} alt={item.name} className="w-full h-full object-cover" /></div><div className="space-y-1.5"><p className="text-xs text-[#64748B]">Alojamiento temporal</p><h2 className="text-lg font-display font-bold">{item.name}</h2><p className="text-xs text-[#475569] tabular-nums">Entrada: <strong>{item.checkIn}</strong> · Salida: <strong>{item.checkOut}</strong> ({item.nights} noches)</p><p className="text-xs text-[#475569] tabular-nums">{item.guests} huéspedes · Tarifa: ${item.pricePerNight.toLocaleString('es-MX')} MXN / noche</p></div></div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100 shrink-0"><div className="sm:text-right"><span className="block text-[11px] text-[#64748B]">Subtotal</span><span className="text-lg font-bold tabular-nums">${item.subtotal.toLocaleString('es-MX')} MXN</span></div><button type="button" disabled={pendingItemId === item.itemId} onClick={() => void handleRemoveItem(item.itemId)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#FCA5A5] text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2] disabled:opacity-60"><Trash2 className="w-3.5 h-3.5" aria-hidden="true" />{pendingItemId === item.itemId ? 'Eliminando…' : 'Eliminar'}</button></div>
              </article>)}
            </section>
            {!isMobile ? <aside className="col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5 sticky top-24"><h2 className="text-lg font-display font-bold">Resumen de viaje</h2><dl className="space-y-2.5 text-sm border-b border-slate-100 pb-4"><div className="flex items-center justify-between text-[#475569]"><dt>Alojamientos guardados</dt><dd className="font-semibold tabular-nums">{items.length}</dd></div><div className="flex items-center justify-between text-base font-bold pt-2 border-t border-slate-100"><dt>Total estimado</dt><dd className="tabular-nums">${total.toLocaleString('es-MX')} MXN</dd></div></dl><div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-[#475569]"><Info className="w-4 h-4 text-[#0F4C5C] shrink-0 mt-0.5" aria-hidden="true" /><p>Demostración académica: no procesa pagos ni bloquea disponibilidad real.</p></div><div className="space-y-2.5"><button type="button" onClick={() => onNavigate('alojamientos')} className="w-full h-10 rounded-lg bg-[#0F4C5C] hover:bg-[#16697A] text-white text-sm font-semibold">Seguir explorando alojamientos</button><button type="button" onClick={() => setConfirmClearOpen(true)} className="w-full h-10 rounded-lg border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2] text-sm font-semibold">Vaciar carrito completo</button></div></aside> : null}
          </div>
          {isMobile ? <div className="sticky bottom-0 z-10 -mx-4 px-4 py-3 bg-white border-t border-[#E2E8F0] flex items-center justify-between gap-3"><div><span className="block text-[11px] text-[#64748B]">Total estimado</span><span className="text-base font-bold tabular-nums">${total.toLocaleString('es-MX')} MXN</span></div><button type="button" onClick={() => setConfirmClearOpen(true)} className="px-4 py-2.5 rounded-lg border border-[#FCA5A5] text-[#B91C1C] text-xs font-semibold">Vaciar carrito</button></div> : null}
        </>
      ) : null}
      {confirmClearOpen ? <div role="dialog" aria-modal="true" aria-labelledby="clear-cart-modal-title" className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"><div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-6 space-y-4 shadow-xl"><h2 id="clear-cart-modal-title" className="text-lg font-display font-bold">¿Vaciar carrito temporal?</h2><p className="text-sm text-[#475569] leading-relaxed">Se eliminarán todos los alojamientos guardados en tu selección temporal actual. Esta acción no afecta reservas reales.</p><div className="flex items-center justify-end gap-2.5 pt-2"><button type="button" onClick={() => setConfirmClearOpen(false)} className="px-4 py-2 rounded-lg border border-[#CBD5E1] text-sm font-medium hover:bg-slate-50">Cancelar</button><button type="button" onClick={() => void handleClearCart()} className="px-4 py-2 rounded-lg bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold">Sí, vaciar carrito</button></div></div></div> : null}
    </main>
  );
};
