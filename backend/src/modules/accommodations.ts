import { Collection } from 'mongodb';
import { z } from 'zod';
import { Accommodation } from '../types.js';

export type AccommodationDocument = Omit<Accommodation, 'id'> & { _id: string };
export const listQuery = z.object({ city: z.string().trim().min(1).optional(), maxPrice: z.coerce.number().nonnegative().optional(), minCapacity: z.coerce.number().int().positive().optional(), petsAllowed: z.enum(['true', 'false']).optional(), page: z.coerce.number().int().positive().default(1), limit: z.coerce.number().int().positive().max(50).default(12) });
export const toAccommodation = ({ _id, ...item }: AccommodationDocument): Accommodation => ({ id: _id, ...item });

export async function listAccommodations(collection: Collection<AccommodationDocument>, raw: unknown) {
  const query = listQuery.parse(raw);
  const filter: Record<string, unknown> = { active: true };
  if (query.city) filter['location.city'] = query.city;
  if (query.maxPrice !== undefined) filter.pricePerNight = { $lte: query.maxPrice };
  if (query.minCapacity !== undefined) filter.capacity = { $gte: query.minCapacity };
  if (query.petsAllowed) filter.petsAllowed = query.petsAllowed === 'true';
  const [items, total] = await Promise.all([collection.find(filter).skip((query.page - 1) * query.limit).limit(query.limit).toArray(), collection.countDocuments(filter)]);
  return { items: items.map(toAccommodation), page: query.page, limit: query.limit, total };
}
