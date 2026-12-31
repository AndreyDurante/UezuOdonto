import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { createApp } from '../app.js';
import { assertJwtSecret } from '../config/adminAuth.js';
import { logger } from '../config/logger.js';

logger.level = 'silent';

const senhaCorreta = 'Senha-de-teste-2026!';
const emailAdmin = 'admin@example.com';
const jwtSecretTeste = 'test-secret-value-with-at-least-thirty-two-characters';
let hashSenha;

before(async () => {
  process.env.JWT_SECRET = jwtSecretTeste;
  process.env.ADMIN_EMAIL = emailAdmin;
  hashSenha = await bcrypt.hash(senhaCorreta, 4);
  process.env.ADMIN_PASSWORD_HASH = hashSenha;
});

test('JWT_SECRET ausente impede a validação de startup', () => {
  const secret = process.env.JWT_SECRET;
  delete process.env.JWT_SECRET;
  assert.throws(() => assertJwtSecret(), /JWT_SECRET/);
  process.env.JWT_SECRET = secret;
});

after(() => {
  delete process.env.JWT_SECRET;
  delete process.env.ADMIN_EMAIL;
  delete process.env.ADMIN_PASSWORD_HASH;
});

async function comServidor(callback) {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    await callback(baseUrl);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
}

async function login(baseUrl, email = emailAdmin, senha = senhaCorreta) {
  return fetch(`${baseUrl}/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, senha }),
  });
}

test('login correto define cookie seguro e /admin/me retorna a identidade', async () => {
  await comServidor(async (baseUrl) => {
    const response = await login(baseUrl);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.token, undefined);

    const setCookie = response.headers.get('set-cookie');
    assert.match(setCookie, /admin_token=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Strict/i);
    assert.match(setCookie, /Path=\/admin/i);

    const cookie = setCookie.split(';')[0];
    const me = await fetch(`${baseUrl}/admin/me`, { headers: { cookie } });
    assert.equal(me.status, 200);
    assert.deepEqual(await me.json(), { admin: { email: emailAdmin } });
  });
});

test('senha e e-mail incorretos retornam a mesma resposta', async () => {
  await comServidor(async (baseUrl) => {
    const senhaErrada = await login(baseUrl, emailAdmin, 'senha errada');
    const emailErrado = await login(baseUrl, 'outra@example.com', senhaCorreta);
    assert.equal(senhaErrada.status, 401);
    assert.equal(emailErrado.status, 401);
    assert.deepEqual(await senhaErrada.json(), await emailErrado.json());
  });
});

test('rota protegida sem cookie responde 401', async () => {
  await comServidor(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/admin/me`);
    assert.equal(response.status, 401);
  });
});

test('rotas /admin adicionadas depois também passam pela proteção global', async () => {
  await comServidor(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/admin/rota-futura`);
    assert.equal(response.status, 401);
  });
});

test('token adulterado responde 401', async () => {
  await comServidor(async (baseUrl) => {
    const response = await login(baseUrl);
    const cookie = response.headers.get('set-cookie').split(';')[0];
    const [nome, token] = cookie.split('=');
    const partes = token.split('.');
    const assinatura = partes[2];
    partes[2] = `${assinatura.startsWith('A') ? 'B' : 'A'}${assinatura.slice(1)}`;

    const me = await fetch(`${baseUrl}/admin/me`, {
      headers: { cookie: `${nome}=${partes.join('.')}` },
    });
    assert.equal(me.status, 401);
  });
});

test('token expirado responde 401', async () => {
  await comServidor(async (baseUrl) => {
    const token = jwt.sign(
      { email: emailAdmin },
      jwtSecretTeste,
      {
        algorithm: 'HS256',
        subject: 'admin',
        issuer: 'durante-odonto-api',
        audience: 'durante-odonto-admin',
        expiresIn: -1,
      },
    );
    const me = await fetch(`${baseUrl}/admin/me`, {
      headers: { cookie: `admin_token=${token}` },
    });
    assert.equal(me.status, 401);
  });
});

test('login limita cinco tentativas por janela, publica o reset e libera após expirar', async (context) => {
  context.mock.timers.enable({ apis: ['Date'] });
  await comServidor(async (baseUrl) => {
    for (let tentativa = 1; tentativa <= 5; tentativa += 1) {
      const response = await login(baseUrl, emailAdmin, 'senha errada');
      assert.equal(response.status, 401);
      assert.match(response.headers.get('ratelimit-policy'), /"5-in-5min"; q=5; w=300/);
    }

    const bloqueada = await login(baseUrl, emailAdmin, 'senha errada');
    assert.equal(bloqueada.status, 429);
    assert.match((await bloqueada.json()).message, /janela de 5 minutos/);
    assert.match(bloqueada.headers.get('ratelimit'), /"5-in-5min"; r=0; t=\d+/);
    assert.match(bloqueada.headers.get('ratelimit-policy'), /"5-in-5min"; q=5; w=300/);

    context.mock.timers.setTime(Date.now() + 5 * 60 * 1000);
    const liberada = await login(baseUrl, emailAdmin, 'senha errada');
    assert.equal(liberada.status, 401);
    assert.match(liberada.headers.get('ratelimit'), /"5-in-5min"; r=4; t=\d+/);
  });
});

test('logout remove o cookie de autenticação', async () => {
  await comServidor(async (baseUrl) => {
    const response = await login(baseUrl);
    const cookie = response.headers.get('set-cookie').split(';')[0];
    const logout = await fetch(`${baseUrl}/admin/logout`, {
      method: 'POST',
      headers: { cookie },
    });
    assert.equal(logout.status, 200);
    assert.match(logout.headers.get('set-cookie'), /admin_token=;/);
  });
});
