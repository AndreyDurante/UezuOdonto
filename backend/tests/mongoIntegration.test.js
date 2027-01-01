import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import Dentista from '../models/Dentista.js';
import Procedimento from '../models/Procedimento.js';

process.env.JWT_SECRET = 'mongo-integration-secret-with-at-least-thirty-two-characters';
process.env.ADMIN_EMAIL = 'admin@example.com';
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.FRONTEND_ORIGINS = 'http://localhost:5173';
const { MongoMemoryServer } = await import('mongodb-memory-server');
const { createApp } = await import('../app.js');
let mongoServer;
let hashSenhaAdmin;
before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri(), { dbName: 'uezuodonto_test' });
  await Promise.all([Admin.init(), Dentista.init(), Procedimento.init()]);
  hashSenhaAdmin = await bcrypt.hash('Senha-integration-2026!', 4);
});
beforeEach(async () => {
  await Promise.all([Admin.deleteMany({}), Dentista.deleteMany({}), Procedimento.deleteMany({})]);
  await mongoose.connection.db.collection('api_rate_limits').deleteMany({});
  await Admin.create({ email: process.env.ADMIN_EMAIL, senhaHash: hashSenhaAdmin });
});
after(async () => { await mongoose.disconnect(); await mongoServer?.stop(); });
async function withServer(callback) {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const baseUrl = 'http://127.0.0.1:' + server.address().port;
  try { await callback(baseUrl); } finally {
    server.closeAllConnections();
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}
async function login(baseUrl) {
  const response = await fetch(baseUrl + '/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: process.env.ADMIN_EMAIL, senha: 'Senha-integration-2026!' }) });
  assert.equal(response.status, 200);
  return response.headers.get('set-cookie').split(';')[0];
}
test('login administrativo consulta hash bcrypt persistido no MongoDB', async () => {
  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl);
    const response = await fetch(baseUrl + '/admin/me', { headers: { cookie } });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { admin: { email: process.env.ADMIN_EMAIL } });
  });
});
test('rotas administrativas persistem procedimentos e dentistas sem campos de agenda', async () => {
  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl);
    const headers = { cookie, 'content-type': 'application/json' };
    const procedureResponse = await fetch(baseUrl + '/admin/procedimentos', { method: 'POST', headers, body: JSON.stringify({ nome: 'Limpeza', descricao: 'Limpeza preventiva' }) });
    assert.equal(procedureResponse.status, 201);
    const procedure = await procedureResponse.json();
    assert.ok(await Procedimento.findById(procedure._id));
    assert.equal(Object.hasOwn(procedure, 'duracaoMin'), false);
    const dentistResponse = await fetch(baseUrl + '/admin/dentistas', { method: 'POST', headers, body: JSON.stringify({ nome: 'Dra. Persist?ncia', cro: 'CRO-SP 90002', descricao: 'Dentista de teste' }) });
    assert.equal(dentistResponse.status, 201);
    const dentist = await dentistResponse.json();
    assert.ok(await Dentista.findById(dentist._id));
    assert.equal(Object.hasOwn(dentist, 'expediente'), false);
  });
});
test('endpoints antigos respondem 404 e preservam registros hist?ricos', async () => {
  await mongoose.connection.db.collection('agendamentos').insertOne({ legacyId: 'preservado' });
  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl);
    for (const url of ['/api/agendamentos', '/api/agendamentos/disponiveis']) {
      assert.equal((await fetch(baseUrl + url)).status, 404);
    }
    for (const url of ['/admin/agendamentos', '/admin/bloqueios']) {
      assert.equal((await fetch(baseUrl + url, { headers: { cookie } })).status, 404);
    }
    assert.equal(await mongoose.connection.db.collection('agendamentos').countDocuments({ legacyId: 'preservado' }), 1);
    const collections = await mongoose.connection.db.listCollections().toArray().then((items) => items.map((item) => item.name));
    assert.equal(collections.includes('bloqueios'), false);
  });
});
