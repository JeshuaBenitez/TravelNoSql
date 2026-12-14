import cors from 'cors';
import express, { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { Dependencies } from './config.js';
import { AccommodationDocument, listAccommodations, toAccommodation } from './modules/accommodations.js';
import { addItem, deleteCart, readCart, removeItem } from './modules/carts.js';
import { getNetwork, listRestaurants, restaurantRecommendations } from './modules/recommendations.js';

export function createApp(deps: Dependencies) {
  const app = express();
  const accommodations = deps.mongo.db().collection<AccommodationDocument>('accommodations');
  app.use(cors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:5173' }));
  app.use(express.json());
  app.get('/api/health', async (_req, res) => {
    try { await Promise.all([deps.mongo.db().command({ ping: 1 }), deps.neo4j.verifyConnectivity(), deps.valkey.ping()]); res.json({ status: 'ok', dependencies: { mongodb: 'ok', neo4j: 'ok', valkey: 'ok' } }); }
    catch { res.status(503).json({ status: 'unavailable' }); }
  });
  app.get('/api/accommodations', async (req, res) => res.json(await listAccommodations(accommodations, req.query)));
  app.get('/api/accommodations/:id', async (req, res) => { const doc = await accommodations.findOne({ _id: req.params.id, active: true }); if (!doc) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Alojamiento no encontrado', details: [] } }); return res.json(toAccommodation(doc)); });
  app.get('/api/restaurants', async (_req, res) => res.json({ items: await listRestaurants(deps.neo4j) }));
  app.get('/api/users/:userId/network', async (req, res) => { const network = await getNetwork(deps.neo4j, req.params.userId); if (!network) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Usuario no encontrado', details: [] } }); return res.json(network); });
  app.get('/api/recommendations/restaurants', async (req, res) => { const userId = String(req.query.userId ?? ''); const restaurantId = String(req.query.restaurantId ?? ''); if (!userId || !restaurantId) throw new ZodError([{ code: 'custom', message: 'userId y restaurantId son obligatorios', path: [] }]); const result = await restaurantRecommendations(deps.neo4j, userId, restaurantId); if (result === 'restaurant-not-found') return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Restaurante no encontrado', details: [] } }); return res.json(result); });
  app.get('/api/cart/:userId', async (req, res) => res.json(await readCart(deps.valkey, req.params.userId)));
  app.post('/api/cart/:userId/items', async (req, res) => { const accommodationId = String(req.body?.accommodationId ?? ''); const doc = await accommodations.findOne({ _id: accommodationId, active: true }); if (!doc) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Alojamiento no encontrado', details: [] } }); return res.status(201).json(await addItem(deps.valkey, req.params.userId, toAccommodation(doc), req.body)); });
  app.delete('/api/cart/:userId/items/:itemId', async (req, res) => { const result = await removeItem(deps.valkey, req.params.userId, req.params.itemId); if (!result) return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Elemento no encontrado', details: [] } }); return res.json(result); });
  app.delete('/api/cart/:userId', async (req, res) => { await deleteCart(deps.valkey, req.params.userId); return res.status(204).send(); });
  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof ZodError) return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Datos inválidos', details: error.issues.map(({ path, message }) => ({ path, message })) } });
    console.error(error); return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Error interno del servidor', details: [] } });
  });
  return app;
}
