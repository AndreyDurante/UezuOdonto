import { assertJwtSecret } from './adminAuth.js';
import { allowedOrigins } from '../middlewares/corsPolicy.js';

function positiveInteger(value, fallback, name) {
  if (value === undefined || value === '') return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    throw new Error(`${name} precisa ser um inteiro positivo.`);
  }
  return parsed;
}

export function trustProxyHops() {
  const value = process.env.TRUST_PROXY_HOPS ?? '0';
  if (!/^\d+$/.test(value)) {
    throw new Error('TRUST_PROXY_HOPS precisa ser um inteiro entre 0 e 10.');
  }
  const hops = Number(value);
  if (hops > 10) throw new Error('TRUST_PROXY_HOPS precisa ser um inteiro entre 0 e 10.');
  return hops;
}

export function apiRateLimitConfig() {
  return {
    windowMs: positiveInteger(process.env.API_RATE_LIMIT_WINDOW_MS, 15 * 60 * 1000, 'API_RATE_LIMIT_WINDOW_MS'),
    limit: positiveInteger(process.env.API_RATE_LIMIT_MAX, 120, 'API_RATE_LIMIT_MAX'),
  };
}

export function assertRuntimeConfig() {
  assertJwtSecret();
  trustProxyHops();
  apiRateLimitConfig();
  const port = positiveInteger(process.env.PORT, 3000, 'PORT');
  if (port > 65_535) throw new Error('PORT precisa estar entre 1 e 65535.');

  const origins = allowedOrigins();
  if (process.env.NODE_ENV === 'production' && origins.length === 0) {
    throw new Error('FRONTEND_ORIGINS precisa estar configurado em produção.');
  }
  for (const origin of origins) {
    let parsed;
    try {
      parsed = new URL(origin);
    } catch {
      throw new Error(`Origem inválida em FRONTEND_ORIGINS: ${origin}.`);
    }
    if (!['http:', 'https:'].includes(parsed.protocol) || parsed.origin !== origin) {
      throw new Error(`FRONTEND_ORIGINS deve conter somente origens HTTP/HTTPS sem caminho: ${origin}.`);
    }
  }

  const logLevels = new Set(['trace', 'debug', 'info', 'warn', 'error', 'fatal', 'silent']);
  if (process.env.LOG_LEVEL && !logLevels.has(process.env.LOG_LEVEL)) {
    throw new Error('LOG_LEVEL precisa ser trace, debug, info, warn, error, fatal ou silent.');
  }
}
