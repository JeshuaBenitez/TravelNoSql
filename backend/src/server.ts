import { createApp } from './app.js';
import { config, connectDependencies, closeDependencies } from './config.js';

const deps = await connectDependencies();
const server = createApp(deps).listen(process.env.PORT ?? 3000, () => console.log('API listening'));
async function shutdown() { server.close(); await closeDependencies(deps); }
process.on('SIGTERM', shutdown); process.on('SIGINT', shutdown);
