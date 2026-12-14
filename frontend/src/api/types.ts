export interface Accommodation { id: string; name: string; type: string; location: { country: string; city: string }; pricePerNight: number; currency: 'MXN'; capacity: number; amenities: string[]; petsAllowed: boolean; images: string[]; extras: Record<string, unknown>; active: boolean }
export interface AccommodationListResponse { items: Accommodation[]; page: number; limit: number; total: number }
export interface UserSummary { id: string; name: string }
export interface Restaurant { id: string; name: string; city: string; cuisine: string }
export interface SecondDegreeFriend extends UserSummary { connectedVia: UserSummary[] }
export interface NetworkResponse { user: UserSummary; directFriends: UserSummary[]; secondDegreeFriends: SecondDegreeFriend[] }
export interface RestaurantRecommendationResponse { restaurant: Restaurant; likedBySecondDegreeFriends: SecondDegreeFriend[] }
export interface CartItem { itemId: string; accommodationId: string; name: string; checkIn: string; checkOut: string; guests: number; nights: number; pricePerNight: number; currency: 'MXN'; subtotal: number }
export interface Cart { userId: string; items: CartItem[]; total: number; currency: 'MXN'; updatedAt: string }
export interface CartResponse { cart: Cart; ttlSeconds: number }
