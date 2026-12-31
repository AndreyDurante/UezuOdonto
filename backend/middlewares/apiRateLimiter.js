import { rateLimit } from 'express-rate-limit';
import { apiRateLimitConfig } from '../config/runtimeConfig.js';
import { MongoOrMemoryRateLimitStore } from './rateLimitStore.js';

export default function createApiRateLimiter() {
  const config = apiRateLimitConfig();
  return rateLimit({
    ...config,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Limite de requisições excedido. Tente novamente mais tarde.' },
    store: new MongoOrMemoryRateLimitStore('api'),
  });
}
