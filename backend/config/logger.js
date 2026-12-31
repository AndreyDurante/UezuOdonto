import pino from 'pino';
import pinoHttp from 'pino-http';
import { randomUUID } from 'node:crypto';

function safePath(req) {
  return (req.originalUrl || req.url || '').split('?')[0];
}

export const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  redact: [
    'req.headers.authorization',
    'req.headers.cookie',
    'password',
    'senha',
    'token',
    'JWT_SECRET',
    'ADMIN_PASSWORD_HASH',
  ],
});

export const requestLogger = pinoHttp({
  logger,
  genReqId(_req, res) {
    const requestId = randomUUID();
    res.setHeader('x-request-id', requestId);
    return requestId;
  },
  customLogLevel(_req, res, error) {
    if (error || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },
  customSuccessMessage(req, res) {
    return `${req.method} ${safePath(req)} ${res.statusCode}`;
  },
  customErrorMessage(req, res) {
    return `${req.method} ${safePath(req)} ${res.statusCode}`;
  },
  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        path: safePath(req),
        remoteAddress: req.remoteAddress,
      };
    },
    res(res) {
      return { statusCode: res.statusCode };
    },
    err(error) {
      return { name: error.name, type: error.type, code: error.code };
    },
  },
});
