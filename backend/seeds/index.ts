import { config, connectDependencies, closeDependencies } from '../src/config.js';
import { AccommodationDocument } from '../src/modules/accommodations.js';

const accommodations: AccommodationDocument[] = [
  { _id: 'acc-001', name: 'Casa del Bosque', type: 'cabana', location: { country: 'México', city: 'Orizaba' }, pricePerNight: 1350, currency: 'MXN', capacity: 4, amenities: ['wifi', 'parking'], petsAllowed: true, images: ['/assets/accommodations/casa-bosque.webp'], extras: { fireplace: true, breakfastIncluded: false }, active: true },
  { _id: 'acc-002', name: 'Hotel Centro Histórico', type: 'hotel', location: { country: 'México', city: 'Puebla' }, pricePerNight: 1900, currency: 'MXN', capacity: 2, amenities: ['wifi', 'elevator', 'gym'], petsAllowed: false, images: ['/assets/accommodations/hotel-centro.webp'], extras: { spa: true, accessibleEntrance: true }, active: true },
  { _id: 'acc-003', name: 'Villa del Mar', type: 'villa', location: { country: 'México', city: 'Veracruz' }, pricePerNight: 2800, currency: 'MXN', capacity: 8, amenities: ['pool', 'kitchen', 'beachAccess'], petsAllowed: true, images: ['/assets/accommodations/villa-mar.webp'], extras: { pool: 'private', theme: 'coastal' }, active: true }
];
const users = [{ id: 'user-001', name: 'Sofía' }, { id: 'user-002', name: 'Ana' }, { id: 'user-003', name: 'Bruno' }, { id: 'user-004', name: 'Carmen' }, { id: 'user-005', name: 'Diego' }];
const restaurants = [{ id: 'rest-001', name: 'La Casona', city: 'Orizaba', cuisine: 'Mexicana' }, { id: 'rest-002', name: 'Verde Olivo', city: 'Puebla', cuisine: 'Mediterránea' }];

const deps = await connectDependencies();
try {
  const collection = deps.mongo.db().collection<AccommodationDocument>('accommodations');
  await collection.bulkWrite(accommodations.map((doc) => ({ replaceOne: { filter: { _id: doc._id }, replacement: doc, upsert: true } })));
  await Promise.all([collection.createIndex({ 'location.city': 1 }), collection.createIndex({ pricePerNight: 1 }), collection.createIndex({ capacity: 1 }), collection.createIndex({ petsAllowed: 1 })]);
  const session = deps.neo4j.session();
  try {
    await session.run('CREATE CONSTRAINT user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE');
    await session.run('CREATE CONSTRAINT restaurant_id IF NOT EXISTS FOR (r:Restaurant) REQUIRE r.id IS UNIQUE');
    await session.run('UNWIND $users AS user MERGE (u:User {id: user.id}) SET u.name = user.name', { users });
    await session.run('UNWIND $restaurants AS restaurant MERGE (r:Restaurant {id: restaurant.id}) SET r.name = restaurant.name, r.city = restaurant.city, r.cuisine = restaurant.cuisine', { restaurants });
    await session.run('MATCH (:User)-[rel:FOLLOWS|LIKES]->() DELETE rel');
    await session.run(`UNWIND $follows AS pair
      MATCH (from:User {id: pair[0]}), (to:User {id: pair[1]})
      MERGE (from)-[:FOLLOWS]->(to)`, { follows: [['user-001','user-002'],['user-002','user-001'],['user-001','user-003'],['user-003','user-001'],['user-002','user-004'],['user-004','user-002'],['user-003','user-004'],['user-004','user-003'],['user-002','user-005'],['user-005','user-002']] });
    await session.run('MATCH (c:User {id: $userId}), (r:Restaurant {id: $restaurantId}) MERGE (c)-[:LIKES]->(r)', { userId: 'user-004', restaurantId: 'rest-001' });
  } finally { await session.close(); }
  console.log(`Seed complete using ${config.mongoUri}`);
} finally { await closeDependencies(deps); }
