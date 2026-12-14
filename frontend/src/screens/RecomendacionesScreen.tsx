import React, { useState } from 'react';
import { ChevronDown, Heart, Info, Search, UserCheck, Users, Utensils } from 'lucide-react';
import {
  MOCK_NETWORK,
  MOCK_RECOMMENDATIONS_BY_RESTAURANT,
  MOCK_RESTAURANTS,
  MOCK_UNIDIRECTIONAL_FOLLOWING,
  UiStateMode,
  ViewportMode,
} from '../data/mockupsData';
import { EngineTag, StateFeedback } from '../components/MockupChrome';

interface RecomendacionesScreenProps {
  viewport: ViewportMode;
  uiState: UiStateMode;
  onChangeUiState: (state: UiStateMode) => void;
}

export const RecomendacionesScreen: React.FC<RecomendacionesScreenProps> = ({
  viewport,
  uiState,
  onChangeUiState,
}) => {
  const isMobile = viewport === 'mobile';
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string>('rest-001');
  const [networkExpanded, setNetworkExpanded] = useState<boolean>(!isMobile);

  const response =
    MOCK_RECOMMENDATIONS_BY_RESTAURANT[selectedRestaurantId] ??
    MOCK_RECOMMENDATIONS_BY_RESTAURANT['rest-001'];

  return (
    <main className={`${isMobile ? 'px-4 py-6 space-y-5' : 'max-w-7xl mx-auto px-6 py-9 space-y-7'}`}>
      {/* Encabezado + Regla de amistad mutua en lenguaje claro */}
      <div className={`grid ${isMobile ? 'grid-cols-1 gap-4' : 'grid-cols-12 gap-6 items-start'}`}>
        <div className={`${isMobile ? '' : 'col-span-6'} space-y-2`}>
          <EngineTag engine="neo4j" label="Neo4j · Red de recomendaciones" />
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-[#0F172A]">
            Recomendaciones de tu círculo
          </h1>
          <p className="text-sm text-[#475569]">
            Descubre a qué amigos de tus amigos les gustó el restaurante que quieres visitar hoy.
          </p>
        </div>

        <aside
          aria-label="Cómo funcionan las recomendaciones"
          className={`${isMobile ? '' : 'col-span-6'} bg-[#EEF2FF] border border-[#C7D2FE] rounded-xl p-4 flex items-start gap-3`}
        >
          <Info className="w-5 h-5 text-[#3730A3] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="text-xs text-[#1E1B4B] leading-relaxed space-y-1">
            <p className="font-semibold">Cómo calculamos tus conexiones</p>
            <p>
              Solo consideramos amigos cuando existe seguimiento mutuo entre ambas personas.
              Mostramos únicamente amigos de tus amigos (2.º grado), sin repetir a nadie aunque
              compartan varios amigos en común.
            </p>
          </div>
        </aside>
      </div>

      {/* Selector de restaurante */}
      <section aria-label="Selector de restaurante" className="bg-white border border-[#E2E8F0] rounded-xl p-4 sm:p-5">
        <div className={`flex ${isMobile ? 'flex-col gap-3' : 'flex-row items-end gap-4'}`}>
          <div className="flex-1">
            <label htmlFor="restaurant-select" className="block text-xs font-semibold text-[#475569] mb-1.5">
              ¿Qué restaurante te gustaría visitar hoy?
            </label>
            <div className="relative">
              <Utensils className="w-4 h-4 text-[#64748B] absolute left-3 top-3" aria-hidden="true" />
              <select
                id="restaurant-select"
                value={selectedRestaurantId}
                onChange={(e) => {
                  setSelectedRestaurantId(e.target.value);
                  onChangeUiState('normal');
                }}
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                {MOCK_RESTAURANTS.map((rest) => (
                  <option key={rest.id} value={rest.id}>
                    {rest.name} · {rest.city} · {rest.cuisine}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onChangeUiState('normal')}
            className="h-10 px-5 rounded-lg bg-[#4338CA] hover:bg-[#3730A3] text-white text-sm font-semibold transition-colors whitespace-nowrap inline-flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
            <span>Ver recomendaciones</span>
          </button>
        </div>
      </section>

      {uiState !== 'normal' ? (
        <StateFeedback
          mode={uiState}
          contextLabel="las recomendaciones"
          emptyTitle="Sin recomendaciones de amigos de tus amigos"
          emptyDescription={`Por ahora ningún amigo de tus amigos ha recomendado ${response.restaurant.name}.`}
          onRetry={() => onChangeUiState('normal')}
          onReset={() => {
            setSelectedRestaurantId('rest-001');
            onChangeUiState('normal');
          }}
        />
      ) : (
        <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'grid-cols-12 gap-7 items-start'}`}>
          {/* Columna izquierda: Resultados de 2.º grado */}
          <section
            aria-labelledby="second-degree-results-heading"
            className={`${isMobile ? '' : 'col-span-7'} space-y-4`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="second-degree-results-heading" className="text-lg font-display font-bold text-[#0F172A]">
                Amigos de tus amigos a quienes les gustó
              </h2>
              <span className="text-xs font-medium text-[#475569]">
                {response.restaurant.name} · {response.restaurant.city}
              </span>
            </div>

            {response.likedBySecondDegreeFriends.length === 0 ? (
              <StateFeedback
                mode="empty"
                contextLabel="recomendaciones"
                emptyTitle={`Aún sin recomendaciones para ${response.restaurant.name}`}
                emptyDescription="Ningún amigo de tus amigos ha marcado este restaurante como favorito. Prueba eligiendo otro destino de la lista."
                onReset={() => setSelectedRestaurantId('rest-001')}
              />
            ) : (
              <div className="space-y-3.5">
                {response.likedBySecondDegreeFriends.map((person) => {
                  const pathCount = person.connectedVia.length;
                  return (
                    <article
                      key={person.id}
                      className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#3730A3] font-display font-bold text-sm flex items-center justify-center shrink-0">
                            {person.name
                              .split(' ')
                              .map((n) => n[0])
                              .join('')}
                          </div>
                          <div>
                            <h3 className="text-base font-display font-bold text-[#0F172A]">
                              {person.name}
                            </h3>
                            <p className="text-xs text-[#64748B]">
                              Amigo de tus amigos · 2.º grado
                            </p>
                          </div>
                        </div>

                        <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#EEF2FF] text-[#3730A3] tabular-nums">
                          {pathCount === 1
                            ? '1 amigo en común'
                            : `${pathCount} amigos en común`}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-xs font-medium text-[#475569]">Conectado a través de:</span>
                        {person.connectedVia.map((bridge) => (
                          <span
                            key={bridge.id}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-[#0F172A]"
                          >
                            <UserCheck className="w-3.5 h-3.5 text-[#0F4C5C]" aria-hidden="true" />
                            <span>{bridge.name}</span>
                          </span>
                        ))}
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center gap-2 text-xs font-medium text-[#0F4C5C]">
                        <Heart className="w-3.5 h-3.5 text-[#E07A5F] fill-[#E07A5F]" aria-hidden="true" />
                        <span>
                          Le gustó <strong>{response.restaurant.name}</strong> ({response.restaurant.city})
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* Columna derecha: Tu círculo social */}
          <aside
            aria-labelledby="network-heading"
            className={`${isMobile ? '' : 'col-span-5'} bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4`}
          >
            {isMobile ? (
              <button
                type="button"
                onClick={() => setNetworkExpanded((prev) => !prev)}
                aria-expanded={networkExpanded}
                className="w-full flex items-center justify-between text-left"
              >
                <div>
                  <h2 id="network-heading" className="text-base font-display font-bold text-[#0F172A]">
                    Tu círculo de viajeros
                  </h2>
                  <p className="text-xs text-[#64748B] tabular-nums">
                    {MOCK_NETWORK.directFriends.length} amigos directos · {MOCK_NETWORK.secondDegreeFriends.length} de 2.º grado
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#475569] transition-transform ${networkExpanded ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            ) : (
              <div>
                <h2 id="network-heading" className="text-lg font-display font-bold text-[#0F172A]">
                  Tu círculo de viajeros
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Así se conectan tus amigos directos con las recomendaciones de segundo grado.
                </p>
              </div>
            )}

            {(!isMobile || networkExpanded) && (
              <div className="space-y-5 pt-1">
                {/* Esquema visual comprensible del recorrido */}
                <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 space-y-2">
                  <p className="text-[11px] font-semibold text-[#475569]">
                    Camino de recomendación
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="px-2.5 py-1 rounded bg-[#0F4C5C] text-white font-semibold">
                      Tú
                    </span>
                    <span className="text-[#475569]" aria-hidden="true">⇄</span>
                    <span className="px-2.5 py-1 rounded bg-white border border-[#CBD5E1] text-[#0F172A] font-medium">
                      Ana / Carlos
                    </span>
                    <span className="text-[#475569]" aria-hidden="true">⇄</span>
                    <span className="px-2.5 py-1 rounded bg-[#EEF2FF] border border-[#C7D2FE] text-[#3730A3] font-semibold">
                      Sofía (2.º grado)
                    </span>
                    <span className="text-[#475569]" aria-hidden="true">→</span>
                    <span className="px-2.5 py-1 rounded bg-[#FFFBEB] border border-[#FDE68A] text-[#92400E] font-medium">
                      {response.restaurant.name}
                    </span>
                  </div>
                </div>

                {/* Lista 1.er grado */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#0F172A] flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#0F4C5C]" aria-hidden="true" />
                    <span>Amigos directos (1.er grado · amistad mutua)</span>
                  </h3>
                  <ul className="divide-y divide-slate-100 border border-[#E2E8F0] rounded-lg">
                    {MOCK_NETWORK.directFriends.map((friend) => (
                      <li key={friend.id} className="px-3.5 py-2.5 flex items-center justify-between text-sm">
                        <span className="font-medium text-[#0F172A]">{friend.name}</span>
                        <span className="text-xs text-[#0F4C5C] font-medium">Amistad mutua</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Lista 2.º grado */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[#0F172A]">
                    Amigos de tus amigos (2.º grado)
                  </h3>
                  <ul className="divide-y divide-slate-100 border border-[#E2E8F0] rounded-lg">
                    {MOCK_NETWORK.secondDegreeFriends.map((friend) => (
                      <li key={friend.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm">
                        <span className="font-medium text-[#0F172A]">{friend.name}</span>
                        <span className="text-xs text-[#64748B]">
                          Vía {friend.connectedVia.map((b) => b.name.split(' ')[0]).join(' y ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Nota educativa sobre seguimiento unidireccional */}
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-[#64748B]">
                    No incluidos (sin amistad mutua)
                  </h3>
                  <ul className="border border-dashed border-[#CBD5E1] rounded-lg px-3.5 py-2.5 space-y-1">
                    {MOCK_UNIDIRECTIONAL_FOLLOWING.map((u) => (
                      <li key={u.id} className="text-xs text-[#64748B]">
                        {u.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </main>
  );
};
