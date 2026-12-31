import jwt from 'jsonwebtoken';

const nomeCookie = 'admin_token';
const jwtIssuer = 'durante-odonto-api';
const jwtAudience = 'durante-odonto-admin';

export const opcoesCookieAdmin = {
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  path: '/admin',
};

export default function protegerAdmin(req, _res, next) {
  const token = req.cookies?.[nomeCookie];
  if (!token) {
    return next(erroNaoAutorizado());
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
      issuer: jwtIssuer,
      audience: jwtAudience,
    });
    if (payload.sub !== 'admin' || typeof payload.email !== 'string') {
      return next(erroNaoAutorizado());
    }

    req.admin = { email: payload.email };
    return next();
  } catch {
    return next(erroNaoAutorizado());
  }
}

function erroNaoAutorizado() {
  const error = new Error('Autenticação necessária.');
  error.statusCode = 401;
  return error;
}

export const adminJwtConfig = { issuer: jwtIssuer, audience: jwtAudience };
export { nomeCookie as cookieAdminNome };
