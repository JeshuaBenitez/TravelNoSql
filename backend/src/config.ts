import { MongoClient } from 'mongodb';
import neo4j, { Driver } from 'neo4j-driver';
import { createClient } from 'redis';

export const config = {
  mongoUri: process.env.MONGO_URI ?? 'mongodb://localhost:27017/travelnosql',
  neo4jUri: process.env.NEO4J_URI ?? 'bolt://localhost:7687',
  neo4jUsername: process.env.NEO4J_USERNAME ?? 'neo4j',
  neo4jPassword: process.env.NEO4J_PASSWORD ?? '',
  valkeyUrl: process.env.VALKEY_URL ?? 'redis://localhost:6379',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173'
};

export type ValkeyClient = ReturnType<typeof createClient>;
export type Dependencies = { mongo: MongoClient; neo4j: Driver; valkey: ValkeyClient };

export async function connectDependencies(): Promise<Dependencies> {
  if (!config.neo4jPassword) throw new Error('NEO4J_PASSWORD no está configurada');
  const mongo = new MongoClient(config.mongoUri);
  await mongo.connect();
  const graph = neo4j.driver(config.neo4jUri, neo4j.auth.basic(config.neo4jUsername, config.neo4jPassword));
  await graph.verifyConnectivity();
  const valkey = createClient({ url: config.valkeyUrl, disableOfflineQueue: true });
  // node-redis emite errores también durante la reconexión; sin un listener
  // Node termina el proceso ante una desconexión temporal de Valkey.
  valkey.on('error', (error) => console.error('Valkey connection error:', error.message));
  await valkey.connect();
  return { mongo, neo4j: graph, valkey };
}

export async function closeDependencies(deps: Dependencies) {
  await Promise.all([deps.mongo.close(), deps.neo4j.close(), deps.valkey.quit()]);
}
