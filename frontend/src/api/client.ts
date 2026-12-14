import type { Accommodation, AccommodationListResponse, CartResponse, NetworkResponse, Restaurant, RestaurantRecommendationResponse } from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers: { 'content-type': 'application/json', ...init?.headers } });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new ApiError(body?.error?.message ?? 'No fue posible completar la solicitud.', response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function getAccommodations(params: URLSearchParams) { return request<AccommodationListResponse>(`/accommodations?${params.toString()}`); }
export function getAccommodation(id: string) { return request<Accommodation>(`/accommodations/${encodeURIComponent(id)}`); }
export function getRestaurants() { return request<{ items: Restaurant[] }>('/restaurants'); }
export function getNetwork(userId: string) { return request<NetworkResponse>(`/users/${encodeURIComponent(userId)}/network`); }
export function getRecommendations(userId: string, restaurantId: string) { const params = new URLSearchParams({ userId, restaurantId }); return request<RestaurantRecommendationResponse>(`/recommendations/restaurants?${params.toString()}`); }
export function getCart(userId: string) { return request<CartResponse>(`/cart/${encodeURIComponent(userId)}`); }
export function addCartItem(userId: string, body: { accommodationId: string; checkIn: string; checkOut: string; guests: number }) { return request<CartResponse>(`/cart/${encodeURIComponent(userId)}/items`, { method: 'POST', body: JSON.stringify(body) }); }
export function removeCartItem(userId: string, itemId: string) { return request<CartResponse>(`/cart/${encodeURIComponent(userId)}/items/${encodeURIComponent(itemId)}`, { method: 'DELETE' }); }
export function clearCart(userId: string) { return request<void>(`/cart/${encodeURIComponent(userId)}`, { method: 'DELETE' }); }
