import './config/loadEnv.js';
import express from 'express';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './config/dbConnect.js';
import { assertFallbackAdminConfig } from './config/adminAuth.js';
import { assertRuntimeConfig, trustProxyHops } from './config/runtimeConfig.js';
import { logger, requestLogger } from './config/logger.js';
import { registerShutdownHandlers } from './config/shutdown.js';
import errorHandler from './errors/errorHandler.js';
import notFound from './middlewares/notFound.js';
import apiCorsPolicy from './middlewares/corsPolicy.js';
import createApiRateLimiter from './middlewares/apiRateLimiter.js';
import procedimentoRoutes from './routes/procedimentoRoutes.js';
import dentistaRoutes from './routes/dentistaRoutes.js';
import agendamentoRoutes from './routes/agendamentoRoutes.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import protegerAdmin from './middlewares/protegerAdmin.js';

const port = Number(process.env.PORT) || 3000;

export function createApp() {
  const app = express();

  app.set('trust proxy', trustProxyHops());
  app.use(helmet());
  app.use(requestLogger);
  app.use(apiCorsPolicy);

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'Durante Odonto API' });
  });
  app.get('/api/health/ready', (_req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;
    res.status(databaseConnected ? 200 : 503).json({
      status: databaseConnected ? 'ready' : 'not_ready',
      database: databaseConnected ? 'connected' : 'disconnected',
    });
  });

  app.use(['/api', '/admin'], createApiRateLimiter());
  app.use(express.json({ limit: '32kb' }));
  app.use(express.urlencoded({ extended: true, limit: '32kb' }));
  app.use(cookieParser());

  app.use('/api/procedimentos', procedimentoRoutes);
  app.use('/api/dentistas', dentistaRoutes);
  app.use('/api/agendamentos', agendamentoRoutes);
  app.use('/admin', (req, res, next) => {
    if (req.method === 'POST' && req.path === '/login') return next();
    return protegerAdmin(req, res, next);
  });
  app.use('/admin', createAdminRouter());

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

export const app = createApp();

export async function startServer() {
  assertRuntimeConfig();

  try {
    await connectDatabase();
  } catch (error) {
    assertFallbackAdminConfig();
    logger.warn(
      { errorName: error.name },
      'MongoDB indisponível; a autenticação do administrador usará as credenciais do ambiente.',
    );
  }

  const server = app.listen(port, () => {
    logger.info({ port }, 'API iniciada.');
  });
  registerShutdownHandlers(server);
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  startServer().catch((error) => {
    logger.fatal({ errorName: error.name, message: error.message }, 'Não foi possível iniciar a API.');
    process.exitCode = 1;
  });
}
