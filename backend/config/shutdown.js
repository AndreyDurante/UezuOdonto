import mongoose from 'mongoose';
import { logger } from './logger.js';

export async function closeServerGracefully(server) {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}

export function registerShutdownHandlers(server) {
  let shuttingDown = false;

  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'Iniciando encerramento gracioso.');

    const timeout = setTimeout(() => {
      logger.error({ signal }, 'Tempo de encerramento excedido; fechando conexões HTTP.');
      server.closeAllConnections?.();
    }, 10_000);
    timeout.unref();

    try {
      await closeServerGracefully(server);
      clearTimeout(timeout);
      logger.info({ signal }, 'Servidor encerrado.');
    } catch (error) {
      clearTimeout(timeout);
      process.exitCode = 1;
      logger.error({ signal, errorName: error.name }, 'Falha ao encerrar o servidor.');
    }
  }

  process.once('SIGINT', () => void shutdown('SIGINT'));
  process.once('SIGTERM', () => void shutdown('SIGTERM'));
}
