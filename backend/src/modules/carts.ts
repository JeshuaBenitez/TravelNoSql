import { createHash } from 'node:crypto';
import { z } from 'zod';
import { ValkeyClient } from '../config.js';
import { Accommodation, Cart, CartItem } from '../types.js';

export const cartTtlSeconds = 3600;
export const addItemSchema = z.object({ accommodationId: z.string().min(1), checkIn: z.string().date(), checkOut: z.string().date(), guests: z.number().int().positive() }).superRefine((value, ctx) => { if (value.checkOut <= value.checkIn) ctx.addIssue({ code: 'custom', message: 'La salida debe ser posterior a la entrada', path: ['checkOut'] }); });
const keyFor = (userId: string) => `cart:user:${userId}`;
export const emptyCart = (userId: string): Cart => ({ userId, items: [], total: 0, currency: 'MXN', updatedAt: new Date().toISOString() });
const countNights = (start: string, end: string) => Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000);
const idFor = (userId: string, input: z.infer<typeof addItemSchema>) => createHash('sha256').update(`${userId}:${input.accommodationId}:${input.checkIn}:${input.checkOut}`).digest('hex').slice(0, 16);

export async function readCart(valkey: ValkeyClient, userId: string) {
  const [raw, ttl] = await Promise.all([valkey.get(keyFor(userId)), valkey.ttl(keyFor(userId))]);
  return { cart: raw ? JSON.parse(raw) as Cart : emptyCart(userId), ttlSeconds: raw ? Math.max(ttl, 0) : 0 };
}
export async function addItem(valkey: ValkeyClient, userId: string, accommodation: Accommodation, body: unknown) {
  const input = addItemSchema.parse(body);
  if (input.guests > accommodation.capacity) throw new z.ZodError([{ code: 'custom', message: `El máximo de huéspedes es ${accommodation.capacity}`, path: ['guests'] }]);
  const current = (await readCart(valkey, userId)).cart;
  const itemId = idFor(userId, input);
  const nights = countNights(input.checkIn, input.checkOut);
  const item: CartItem = { itemId, accommodationId: accommodation.id, name: accommodation.name, checkIn: input.checkIn, checkOut: input.checkOut, guests: input.guests, nights, pricePerNight: accommodation.pricePerNight, currency: 'MXN', subtotal: nights * accommodation.pricePerNight };
  const items = [...current.items.filter((existing) => existing.itemId !== itemId), item];
  const cart: Cart = { userId, items, total: items.reduce((total, entry) => total + entry.subtotal, 0), currency: 'MXN', updatedAt: new Date().toISOString() };
  await valkey.set(keyFor(userId), JSON.stringify(cart), { EX: cartTtlSeconds });
  return { cart, ttlSeconds: cartTtlSeconds };
}
export async function removeItem(valkey: ValkeyClient, userId: string, itemId: string) {
  const current = (await readCart(valkey, userId)).cart;
  const items = current.items.filter((item) => item.itemId !== itemId);
  if (items.length === current.items.length) return null;
  const cart: Cart = { ...current, items, total: items.reduce((total, item) => total + item.subtotal, 0), updatedAt: new Date().toISOString() };
  await valkey.set(keyFor(userId), JSON.stringify(cart), { EX: cartTtlSeconds });
  return { cart, ttlSeconds: cartTtlSeconds };
}
export const deleteCart = (valkey: ValkeyClient, userId: string) => valkey.del(keyFor(userId));
