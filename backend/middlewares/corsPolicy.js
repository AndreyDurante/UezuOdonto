const metodosPermitidos = new Set(['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS']);
const headersPermitidos = new Set(['authorization', 'content-type', 'x-request-id']);

export function allowedOrigins() {
  const configured = process.env.FRONTEND_ORIGINS
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (configured?.length) return configured;
  if (process.env.NODE_ENV === 'production') return [];
  return ['http://localhost:5173'];
}

export default function corsPolicy(req, res, next) {
  const origin = req.get('Origin');
  if (!origin) {
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    return next();
  }

  if (!allowedOrigins().includes(origin)) {
    return res.status(403).json({ message: 'Origem não permitida.' });
  }

  res.vary('Origin');
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Expose-Headers', 'x-request-id');

  if (req.method !== 'OPTIONS') return next();

  const requestedMethod = req.get('Access-Control-Request-Method')?.toUpperCase();
  if (requestedMethod && !metodosPermitidos.has(requestedMethod)) {
    return res.status(403).json({ message: 'Método CORS não permitido.' });
  }

  const requestedHeaders = (req.get('Access-Control-Request-Headers') || '')
    .split(',')
    .map((header) => header.trim().toLowerCase())
    .filter(Boolean);
  if (requestedHeaders.some((header) => !headersPermitidos.has(header))) {
    return res.status(403).json({ message: 'Header CORS não permitido.' });
  }

  res.setHeader('Access-Control-Allow-Methods', [...metodosPermitidos].join(','));
  res.setHeader('Access-Control-Allow-Headers', [...headersPermitidos].join(','));
  res.setHeader('Access-Control-Max-Age', '600');
  return res.sendStatus(204);
}
