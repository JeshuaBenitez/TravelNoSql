import { useEffect, useState } from 'react';
import { ChevronDown, Heart, Info, Search, UserCheck, Users, Utensils } from 'lucide-react';
import { getNetwork, getRecommendations, getRestaurants } from '../api/client';
import type { NetworkResponse, Restaurant, RestaurantRecommendationResponse } from '../api/types';
import { EngineTag, StateFeedback } from '../components/MockupChrome';
import type { UiStateMode, ViewportMode } from '../data/mockupsData';

interface Props { viewport: ViewportMode; uiState: UiStateMode; onChangeUiState: (state: UiStateMode) => void }
const DEMO_USER_ID = 'user-001';
type RequestState = 'loading' | 'success' | 'error';

export const RecomendacionesScreen = ({ viewport }: Props) => {
  const isMobile = viewport === 'mobile';
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState('rest-001');
  const [network, setNetwork] = useState<NetworkResponse | null>(null);
  const [recommendation, setRecommendation] = useState<RestaurantRecommendationResponse | null>(null);
  const [state, setState] = useState<RequestState>('loading');
  const [networkExpanded, setNetworkExpanded] = useState(!isMobile);

  const loadInitial = async () => {
    setState('loading');
    try {
      const [restaurantData, networkData, recommendationData] = await Promise.all([
        getRestaurants(), getNetwork(DEMO_USER_ID), getRecommendations(DEMO_USER_ID, 'rest-001'),
      ]);
      setRestaurants(restaurantData.items); setNetwork(networkData); setRecommendation(recommendationData); setSelectedRestaurantId('rest-001'); setState('success');
    } catch { setState('error'); }
  };

  useEffect(() => { void loadInitial(); }, []);

  const loadSelected = async () => {
    setState('loading');
    try { setRecommendation(await getRecommendations(DEMO_USER_ID, selectedRestaurantId)); setState('success'); }
    catch { setState('error'); }
  };

  return (
    <main className={isMobile ? 'px-4 py-6 space-y-5' : 'max-w-7xl mx-auto px-6 py-9 space-y-7'}>
      <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-12 gap-6 items-start'}`}>
        <div className={`${isMobile ? '' : 'col-span-6'} space-y-2`}><EngineTag engine="neo4j" label="Neo4j · Red de recomendaciones" /><h1 className="text-2xl sm:text-3xl font-display font-bold">Recomendaciones de tu círculo</h1><p className="text-sm text-[#475569]">Descubre a qué amigos de tus amigos les gustó el restaurante que quieres visitar hoy.</p></div>
        <aside aria-label="Cómo funcionan las recomendaciones" className={`${isMobile ? '' : 'col-span-6'} bg-[#EEF2FF] border border-[#C7D2FE] rounded-xl p-4 flex items-start gap-3`}><Info className="w-5 h-5 text-[#3730A3] shrink-0 mt-0.5" aria-hidden="true" /><div className="text-xs text-[#1E1B4B] leading-relaxed space-y-1"><p className="font-semibold">Cómo calculamos tus conexiones</p><p>Solo consideramos amigos cuando existe seguimiento mutuo. Mostramos únicamente amistades de 2.º grado y deduplicamos personas aunque existan varios caminos.</p></div></aside>
      </div>

      <section aria-label="Selector de restaurante" className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
        <div className={`flex ${isMobile ? 'flex-col gap-3' : 'flex-row items-end gap-4'}`}>
          <div className="flex-1"><label htmlFor="restaurant-select" className="block text-xs font-semibold text-[#475569] mb-1.5">¿Qué restaurante te gustaría visitar hoy?</label><div className="relative"><Utensils className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" /><select id="restaurant-select" value={selectedRestaurantId} onChange={(event) => setSelectedRestaurantId(event.target.value)} disabled={restaurants.length === 0} className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] bg-white text-sm">{restaurants.map((restaurant) => <option key={restaurant.id} value={restaurant.id}>{restaurant.name} · {restaurant.city} · {restaurant.cuisine}</option>)}</select></div></div>
          <button type="button" onClick={() => void loadSelected()} disabled={restaurants.length === 0 || state === 'loading'} className="h-10 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2"><Search className="w-4 h-4" aria-hidden="true" />Ver recomendaciones</button>
        </div>
      </section>

      {state === 'loading' ? <StateFeedback mode="loading" contextLabel="las recomendaciones" /> : null}
      {state === 'error' ? <StateFeedback mode="error" contextLabel="las recomendaciones" onRetry={() => void loadInitial()} /> : null}
      {state === 'success' && recommendation && network ? (
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-7 items-start'}`}>
          <section aria-labelledby="second-degree-results-heading" className={`${isMobile ? '' : 'col-span-7'} space-y-4`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 id="second-degree-results-heading" className="text-lg font-display font-bold">Amigos de tus amigos a quienes les gustó</h2><span className="text-xs font-medium text-[#475569]">{recommendation.restaurant.name} · {recommendation.restaurant.city}</span></div>
            {recommendation.likedBySecondDegreeFriends.length === 0 ? <StateFeedback mode="empty" contextLabel="recomendaciones" emptyTitle={`Aún sin recomendaciones para ${recommendation.restaurant.name}`} emptyDescription="Ningún amigo de tus amigos ha marcado este restaurante como favorito. Prueba eligiendo otro destino." /> : (
              <div className="space-y-3.5">{recommendation.likedBySecondDegreeFriends.map((person) => (
                <article key={person.id} className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#3730A3] font-display font-bold text-sm flex items-center justify-center shrink-0">{person.name.split(' ').map((part) => part[0]).join('')}</div><div><h3 className="text-base font-display font-bold">{person.name}</h3><p className="text-xs text-[#64748B]">Amigo de tus amigos · 2.º grado</p></div></div><span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#3730A3] tabular-nums">{person.connectedVia.length === 1 ? '1 amigo en común' : `${person.connectedVia.length} amigos en común`}</span></div>
                  <div className="flex flex-wrap items-center gap-2 pt-1"><span className="text-xs font-medium text-[#475569]">Conectado a través de:</span>{person.connectedVia.map((bridge) => <span key={bridge.id} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium"><UserCheck className="w-3.5 h-3.5 text-[#0F4C5C]" aria-hidden="true" />{bridge.name}</span>)}</div>
                  <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-[#0F4C5C]"><Heart className="w-3.5 h-3.5 text-[#E07A5F] fill-[#E07A5F]" aria-hidden="true" />Le gustó <strong>{recommendation.restaurant.name}</strong> ({recommendation.restaurant.city})</div>
                </article>
              ))}</div>
            )}
          </section>

          <aside aria-labelledby="network-heading" className={`${isMobile ? '' : 'col-span-5'} bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4`}>
            {isMobile ? <button type="button" onClick={() => setNetworkExpanded((open) => !open)} aria-expanded={networkExpanded} className="w-full flex items-center justify-between text-left"><div><h2 id="network-heading" className="text-base font-display font-bold">Tu círculo de viajeros</h2><p className="text-xs text-[#64748B] tabular-nums">{network.directFriends.length} amigos directos · {network.secondDegreeFriends.length} de 2.º grado</p></div><ChevronDown className={`w-4 h-4 transition-transform ${networkExpanded ? 'rotate-180' : ''}`} aria-hidden="true" /></button> : <div><h2 id="network-heading" className="text-lg font-display font-bold">Tu círculo de viajeros</h2><p className="text-xs text-[#64748B] mt-0.5">Así se conectan tus amigos directos con las recomendaciones.</p></div>}
            {(!isMobile || networkExpanded) ? <div className="space-y-5 pt-1">
              <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 space-y-2"><p className="text-[11px] font-semibold text-[#475569]">Camino de recomendación</p><div className="flex flex-wrap items-center gap-1.5 text-xs"><span className="px-2.5 py-1 rounded bg-[#0F4C5C] text-white font-semibold">Tú</span><span aria-hidden="true">⇄</span><span className="px-2.5 py-1 rounded bg-white border">Amigo directo</span><span aria-hidden="true">⇄</span><span className="px-2.5 py-1 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#3730A3] font-semibold">2.º grado</span><span aria-hidden="true">→</span><span className="px-2.5 py-1 rounded bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E]">{recommendation.restaurant.name}</span></div></div>
              <div className="space-y-2"><h3 className="text-xs font-semibold flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-[#0F4C5C]" aria-hidden="true" />Amigos directos (amistad mutua)</h3><ul className="divide-y divide-slate-100 border border-[#E2E8F0] rounded-lg">{network.directFriends.map((friend) => <li key={friend.id} className="px-3.5 py-2.5 flex items-center justify-between text-sm"><span className="font-medium">{friend.name}</span><span className="text-xs text-[#0F4C5C]">Amistad mutua</span></li>)}</ul></div>
              <div className="space-y-2"><h3 className="text-xs font-semibold">Amigos de tus amigos (2.º grado)</h3>{network.secondDegreeFriends.length === 0 ? <p className="text-xs text-[#64748B]">No hay conexiones de segundo grado.</p> : <ul className="divide-y divide-slate-100 border border-[#E2E8F0] rounded-lg">{network.secondDegreeFriends.map((friend) => <li key={friend.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm"><span className="font-medium">{friend.name}</span><span className="text-xs text-[#64748B]">Vía {friend.connectedVia.map((bridge) => bridge.name).join(' y ')}</span></li>)}</ul>}</div>
              <p className="text-xs text-[#64748B] border border-dashed border-[#CBD5E1] rounded-lg px-3.5 py-2.5">Los seguimientos unidireccionales no aparecen porque no cumplen la regla de amistad mutua.</p>
            </div> : null}
          </aside>
        </div>
      ) : null}
    </main>
  );
};
