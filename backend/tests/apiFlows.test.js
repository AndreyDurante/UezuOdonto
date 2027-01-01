import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { assertRuntimeConfig } from '../config/runtimeConfig.js';
import { logger } from '../config/logger.js';
import { closeServerGracefully } from '../config/shutdown.js';
import Dentista from '../models/Dentista.js';
import Procedimento from '../models/Procedimento.js';

process.env.JWT_SECRET = 'api-flow-test-secret-with-at-least-thirty-two-characters';
logger.level = 'silent';

const idProcedimento = new mongoose.Types.ObjectId();
const idDentistaA = new mongoose.Types.ObjectId();
const idInexistente = new mongoose.Types.ObjectId();

function mock(target, key, replacement) {
  const original = target[key];
  target[key] = replacement;
  return () => {
    target[key] = original;
  };
}

async function withServer(patches, callback) {
  const restaurar = patches.map(([target, key, replacement]) => mock(target, key, replacement));
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    await callback(baseUrl);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
    restaurar.reverse().forEach((restore) => restore());
  }
}

function queryWithSort(result) {
  return { sort: async () => result };
}

function adminCookie() {
  const token = jwt.sign(
    { email: 'admin@example.com' },
    process.env.JWT_SECRET,
    {
      algorithm: 'HS256',
      subject: 'admin',
      issuer: 'durante-odonto-api',
      audience: 'durante-odonto-admin',
      expiresIn: '8h',
    },
  );
  return `admin_token=${token}`;
}

test('GET catálogo lista apenas os procedimentos ativos e consulta por ID', async () => {
  const procedimento = { _id: idProcedimento, nome: 'Consulta', ativo: true };
  await withServer(
    [
      [Procedimento, 'find', () => queryWithSort([procedimento])],
      [Procedimento, 'findById', async (id) => (id === idProcedimento.toString() ? procedimento : null)],
    ],
    async (baseUrl) => {
      const lista = await fetch(`${baseUrl}/api/procedimentos`);
      assert.equal(lista.status, 200);
      assert.deepEqual(await lista.json(), [
        { _id: idProcedimento.toString(), nome: 'Consulta', ativo: true },
      ]);

      const detalhe = await fetch(`${baseUrl}/api/procedimentos/${idProcedimento}`);
      assert.equal(detalhe.status, 200);
      assert.equal((await detalhe.json()).nome, 'Consulta');
    },
  );
});

test('GET catálogo valida ObjectId e responde 404 para registro ausente', async () => {
  await withServer(
    [[Procedimento, 'findById', async () => null]],
    async (baseUrl) => {
      const idInvalido = await fetch(`${baseUrl}/api/procedimentos/invalido`);
      assert.equal(idInvalido.status, 400);

      const ausente = await fetch(`${baseUrl}/api/procedimentos/${idInexistente}`);
      assert.equal(ausente.status, 404);
    },
  );
});

test('GET dentistas lista e consulta profissionais ativos', async () => {
  const dentista = { _id: idDentistaA, nome: 'Dra. Ana', ativo: true };
  await withServer(
    [
      [Dentista, 'find', () => queryWithSort([dentista])],
      [Dentista, 'findById', async () => dentista],
      [Dentista, 'findOne', async (filter) => filter.ativo === true && dentista.ativo ? dentista : null],
    ],
    async (baseUrl) => {
      const lista = await fetch(`${baseUrl}/api/dentistas`);
      assert.equal(lista.status, 200);
      assert.equal((await lista.json())[0].nome, 'Dra. Ana');

      const detalhe = await fetch(`${baseUrl}/api/dentistas/${idDentistaA}`);
      assert.equal(detalhe.status, 200);
      assert.equal((await detalhe.json()).nome, 'Dra. Ana');

      dentista.ativo = false;
      const detalheInativoPublico = await fetch(`${baseUrl}/api/dentistas/${idDentistaA}`);
      assert.equal(detalheInativoPublico.status, 404);

      const detalheInativoAdmin = await fetch(`${baseUrl}/admin/dentistas/${idDentistaA}`, { headers: { cookie: adminCookie() } });
      assert.equal(detalheInativoAdmin.status, 200);
      assert.equal((await detalheInativoAdmin.json()).ativo, false);
    },
  );
});

test('CORS permite a origem configurada com cookies e responde preflight', async () => {
  const anterior = process.env.FRONTEND_ORIGINS;
  process.env.FRONTEND_ORIGINS = 'http://frontend.test';
  try {
    await withServer([], async (baseUrl) => {
      const resposta = await fetch(`${baseUrl}/api/health`, {
        headers: { origin: 'http://frontend.test' },
      });
      assert.equal(resposta.status, 200);
      assert.equal(resposta.headers.get('access-control-allow-origin'), 'http://frontend.test');
      assert.equal(resposta.headers.get('access-control-allow-credentials'), 'true');

      const preflight = await fetch(`${baseUrl}/admin/login`, {
        method: 'OPTIONS',
        headers: {
          origin: 'http://frontend.test',
          'access-control-request-method': 'POST',
          'access-control-request-headers': 'content-type',
        },
      });
      assert.equal(preflight.status, 204);
      assert.match(preflight.headers.get('access-control-allow-methods'), /POST/);
    });
  } finally {
    if (anterior === undefined) delete process.env.FRONTEND_ORIGINS;
    else process.env.FRONTEND_ORIGINS = anterior;
  }
});

test('CORS bloqueia origens e headers não configurados', async () => {
  const anterior = process.env.FRONTEND_ORIGINS;
  process.env.FRONTEND_ORIGINS = 'http://frontend.test';
  try {
    await withServer([], async (baseUrl) => {
      const origemBloqueada = await fetch(`${baseUrl}/api/health`, {
        headers: { origin: 'http://outro-site.test' },
      });
      assert.equal(origemBloqueada.status, 403);

      const headerBloqueado = await fetch(`${baseUrl}/api/procedimentos`, {
        method: 'OPTIONS',
        headers: {
          origin: 'http://frontend.test',
          'access-control-request-method': 'GET',
          'access-control-request-headers': 'x-unknown-header',
        },
      });
      assert.equal(headerBloqueado.status, 403);
    });
  } finally {
    if (anterior === undefined) delete process.env.FRONTEND_ORIGINS;
    else process.env.FRONTEND_ORIGINS = anterior;
  }
});

test('limite geral de requisições devolve 429 depois do máximo configurado', async () => {
  const anterior = process.env.API_RATE_LIMIT_MAX;
  process.env.API_RATE_LIMIT_MAX = '2';
  try {
    await withServer(
      [[Procedimento, 'find', () => queryWithSort([])]],
      async (baseUrl) => {
        assert.equal((await fetch(`${baseUrl}/api/procedimentos`)).status, 200);
        assert.equal((await fetch(`${baseUrl}/api/procedimentos`)).status, 200);
        const limitada = await fetch(`${baseUrl}/api/procedimentos`);
        assert.equal(limitada.status, 429);
        assert.match(limitada.headers.get('ratelimit'), /2-in-15min/);
      },
    );
  } finally {
    if (anterior === undefined) delete process.env.API_RATE_LIMIT_MAX;
    else process.env.API_RATE_LIMIT_MAX = anterior;
  }
});

test('health liveness e readiness informam estados diferentes sem MongoDB', async () => {
  await withServer([], async (baseUrl) => {
    const liveness = await fetch(`${baseUrl}/api/health`);
    const readiness = await fetch(`${baseUrl}/api/health/ready`);
    assert.equal(liveness.status, 200);
    assert.equal(readiness.status, 503);
    assert.equal((await readiness.json()).database, 'disconnected');
    assert.ok(liveness.headers.get('x-request-id'));
    assert.equal(liveness.headers.get('x-content-type-options'), 'nosniff');
  });
});

test('configuração de produção exige origem de frontend e valida proxy', () => {
  const anteriorNodeEnv = process.env.NODE_ENV;
  const anteriorOrigins = process.env.FRONTEND_ORIGINS;
  const anteriorProxy = process.env.TRUST_PROXY_HOPS;
  process.env.NODE_ENV = 'production';
  process.env.FRONTEND_ORIGINS = '';
  process.env.TRUST_PROXY_HOPS = '1';
  try {
    assert.throws(() => assertRuntimeConfig(), /FRONTEND_ORIGINS/);
    process.env.FRONTEND_ORIGINS = 'https://admin.duranteodonto.com.br';
    assert.doesNotThrow(() => assertRuntimeConfig());
    process.env.TRUST_PROXY_HOPS = 'true';
    assert.throws(() => assertRuntimeConfig(), /TRUST_PROXY_HOPS/);
  } finally {
    if (anteriorNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = anteriorNodeEnv;
    if (anteriorOrigins === undefined) delete process.env.FRONTEND_ORIGINS;
    else process.env.FRONTEND_ORIGINS = anteriorOrigins;
    if (anteriorProxy === undefined) delete process.env.TRUST_PROXY_HOPS;
    else process.env.TRUST_PROXY_HOPS = anteriorProxy;
  }
});

test('encerramento gracioso fecha o servidor HTTP', async () => {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  await closeServerGracefully(server);
  assert.equal(server.listening, false);
});

test('admin gerencia procedimentos com validação, edição e desativação', async () => {
  let procedimentoAtual = { _id: idProcedimento, nome: 'Avaliação', ativo: true };
  await withServer(
    [
      [Procedimento, 'find', () => ({ sort: async () => [procedimentoAtual] })],
      [Procedimento, 'findById', async () => procedimentoAtual],
      [Procedimento, 'create', async (body) => {
        procedimentoAtual = { _id: idProcedimento, ...body };
        return procedimentoAtual;
      }],
      [Procedimento, 'findByIdAndUpdate', async (_id, update) => {
        procedimentoAtual = { ...procedimentoAtual, ...update };
        return procedimentoAtual;
      }],
    ],
    async (baseUrl) => {
      const cookie = adminCookie();
      const lista = await fetch(`${baseUrl}/admin/procedimentos`, { headers: { cookie } });
      assert.equal(lista.status, 200);

      const inválido = await fetch(`${baseUrl}/admin/procedimentos`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ nome: 'A', descricao: 'Curta' }),
      });
      assert.equal(inválido.status, 400);

      const criado = await fetch(`${baseUrl}/admin/procedimentos`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ nome: 'Limpeza', descricao: 'Procedimento de prevenção', }),
      });
      assert.equal(criado.status, 201);

      const atualizado = await fetch(`${baseUrl}/admin/procedimentos/${idProcedimento}`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ descricao: 'Preven??o atualizada' }),
      });
      assert.equal(atualizado.status, 200);
      assert.equal((await atualizado.json()).descricao, 'Preven??o atualizada');

      const removido = await fetch(`${baseUrl}/admin/procedimentos/${idProcedimento}`, {
        method: 'DELETE',
        headers: { cookie },
      });
      assert.equal(removido.status, 200);
      assert.equal((await removido.json()).ativo, false);
    },
  );
});

test('admin gerencia dentistas', async () => {
  let dentistaAtual = { _id: idDentistaA, nome: 'Dra. Ana', ativo: true };
  await withServer(
    [
      [Dentista, 'find', async () => ({ sort: async () => [dentistaAtual] })],
      [Dentista, 'findById', async () => dentistaAtual],
      [Dentista, 'create', async (body) => {
        dentistaAtual = { _id: idDentistaA, ...body };
        return dentistaAtual;
      }],
      [Dentista, 'findByIdAndUpdate', async (_id, update) => {
        dentistaAtual = { ...dentistaAtual, ...update };
        return dentistaAtual;
      }],
    ],
    async (baseUrl) => {
      const cookie = adminCookie();
      const inválido = await fetch(`${baseUrl}/admin/dentistas`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          nome: 'Dr. Teste',
          cro: 'X',
          descricao: 'Profissional',
                  }),
      });
      assert.equal(inválido.status, 400);

      const criado = await fetch(`${baseUrl}/admin/dentistas`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          nome: 'Dr. Teste',
          cro: 'CRO-SP 123',
          descricao: 'Profissional da clínica',
          especialidades: ['Ortodontia'],
                  }),
      });
      assert.equal(criado.status, 201);

      const atualizado = await fetch(`${baseUrl}/admin/dentistas/${idDentistaA}`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ ativo: false }),
      });
      assert.equal(atualizado.status, 200);
      assert.equal((await atualizado.json()).ativo, false);

      const removido = await fetch(`${baseUrl}/admin/dentistas/${idDentistaA}`, {
        method: 'DELETE',
        headers: { cookie },
      });
      assert.equal(removido.status, 200);
    },
  );
});


test('rotas de agendamento e bloqueios foram removidas', async () => {
  await withServer([], async (baseUrl) => {
    for (const url of ['/api/agendamentos', '/api/agendamentos/disponiveis']) {
      assert.equal((await fetch(baseUrl + url)).status, 404, url);
    }
    for (const url of ['/admin/agendamentos', '/admin/bloqueios']) {
      assert.equal((await fetch(baseUrl + url, { headers: { cookie: adminCookie() } })).status, 404, url);
    }
  });
});
