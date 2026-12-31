import mongoose from 'mongoose';
import { logger } from './logger.js';

export async function connectDatabase() {
  const connectionString = process.env.MONGODB_URI;

  if (!connectionString) {
    throw new Error('A variável MONGODB_URI não está definida no arquivo .env.');
  }

  await mongoose.connect(connectionString);
  logger.info('Conexão com MongoDB estabelecida.');
}
