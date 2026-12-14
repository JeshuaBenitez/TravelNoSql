import { Driver } from 'neo4j-driver';
import { Restaurant, SecondDegreeFriend, UserSummary } from '../types.js';

const asString = (value: unknown) => String(value);
const friendFrom = (record: { get(key: string): unknown }): SecondDegreeFriend => ({ id: asString(record.get('id')), name: asString(record.get('name')), connectedVia: (record.get('via') as Array<{ id: string; name: string }>).map((friend) => ({ id: friend.id, name: friend.name })) });

const secondDegreeQuery = `
MATCH (me:User {id: $userId})-[:FOLLOWS]->(friend:User)-[:FOLLOWS]->(me)
MATCH (friend)-[:FOLLOWS]->(candidate:User)-[:FOLLOWS]->(friend)
WHERE candidate <> me AND NOT ((me)-[:FOLLOWS]->(candidate) AND (candidate)-[:FOLLOWS]->(me))
WITH candidate, collect(DISTINCT {id: friend.id, name: friend.name}) AS via
RETURN candidate.id AS id, candidate.name AS name, via ORDER BY name`;

export async function getNetwork(driver: Driver, userId: string) {
  const session = driver.session();
  try {
    const userResult = await session.run('MATCH (u:User {id: $userId}) RETURN u.id AS id, u.name AS name', { userId });
    if (!userResult.records[0]) return null;
    const directResult = await session.run(`MATCH (me:User {id: $userId})-[:FOLLOWS]->(friend:User)-[:FOLLOWS]->(me) RETURN DISTINCT friend.id AS id, friend.name AS name ORDER BY name`, { userId });
    const secondResult = await session.run(secondDegreeQuery, { userId });
    const user: UserSummary = { id: asString(userResult.records[0].get('id')), name: asString(userResult.records[0].get('name')) };
    return { user, directFriends: directResult.records.map((r) => ({ id: asString(r.get('id')), name: asString(r.get('name')) })), secondDegreeFriends: secondResult.records.map(friendFrom) };
  } finally { await session.close(); }
}

export async function listRestaurants(driver: Driver): Promise<Restaurant[]> {
  const session = driver.session();
  try { const result = await session.run('MATCH (r:Restaurant) RETURN r.id AS id, r.name AS name, r.city AS city, r.cuisine AS cuisine ORDER BY name'); return result.records.map((record) => ({ id: asString(record.get('id')), name: asString(record.get('name')), city: asString(record.get('city')), cuisine: asString(record.get('cuisine')) })); } finally { await session.close(); }
}

export async function restaurantRecommendations(driver: Driver, userId: string, restaurantId: string) {
  const session = driver.session();
  try {
    const restaurantResult = await session.run('MATCH (r:Restaurant {id: $restaurantId}) RETURN r.id AS id, r.name AS name, r.city AS city, r.cuisine AS cuisine', { restaurantId });
    if (!restaurantResult.records[0]) return 'restaurant-not-found' as const;
    const r = restaurantResult.records[0];
    const friends = await session.run(`${secondDegreeQuery.replace('RETURN candidate.id AS id, candidate.name AS name, via ORDER BY name', 'MATCH (candidate)-[:LIKES]->(:Restaurant {id: $restaurantId}) RETURN candidate.id AS id, candidate.name AS name, via ORDER BY name')}`, { userId, restaurantId });
    return { restaurant: { id: asString(r.get('id')), name: asString(r.get('name')), city: asString(r.get('city')), cuisine: asString(r.get('cuisine')) }, likedBySecondDegreeFriends: friends.records.map(friendFrom) };
  } finally { await session.close(); }
}
