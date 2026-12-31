import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Admin from '../models/Admin.js';
import Agendamento from '../models/Agendamento.js';
import Bloqueio from '../models/Bloqueio.js';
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
  await mongoose.connect(mongoServer.getUri(), { dbName: 'duranteodonto_test' });
  await Promise.all([
    Admin.init(),
    Agendamento.init(),
    Bloqueio.init(),
    Dentista.init(),
    Procedimento.init(),
  ]);
  hashSenhaAdmin = await bcrypt.hash('Senha-integration-2026!', 4);
});

beforeEach(async () => {
  await Promise.all([
    Admin.deleteMany({}),
    Agendamento.deleteMany({}),
    Bloqueio.deleteMany({}),
    Dentista.deleteMany({}),
    Procedimento.deleteMany({}),
  ]);
  await mongoose.connection.db.collection('api_rate_limits').deleteMany({});
  await Admin.create({ email: process.env.ADMIN_EMAIL, senhaHash: hashSenhaAdmin });
});

after(async () => {
  await mongoose.disconnect();
  await mongoServer?.stop();
});

async function withServer(callback) {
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
  }
}

async function login(baseUrl) {
  const response = await fetch(`${baseUrl}/admin/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, senha: 'Senha-integration-2026!' }),
  });
  assert.equal(response.status, 200);
  return response.headers.get('set-cookie').split(';')[0];
}

function mondayDate() {
  const date = new Date('2031-01-01T12:00:00Z');
  while (date.getUTCDay() !== 1) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

async function seedSchedule({ duracaoMin = 60, fim = '10:00' } = {}) {
  const data = mondayDate();
  const procedimento = await Procedimento.create({
    nome: 'Consulta',
    descricao: 'Consulta odontológica',
    duracaoMin,
  });
  const dentista = await Dentista.create({
    nome: 'Dra. Integração',
    cro: 'CRO-SP 90001',
    descricao: 'Dentista de teste',
    expediente: [{ diaSemana: 1, inicio: '08:00', fim }],
  });
  return { data, procedimento, dentista, inicio: new Date(`${data}T08:00:00-03:00`) };
}

test('login de administrador consulta hash bcrypt persistido no MongoDB', async () => {
  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl);
    const response = await fetch(`${baseUrl}/admin/me`, { headers: { cookie } });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { admin: { email: process.env.ADMIN_EMAIL } });
  });
});

test('agenda real persiste solicitação, ocupa slots, altera status e libera agenda ao cancelar', async () => {
  const { data, procedimento, dentista, inicio } = await seedSchedule();
  await withServer(async (baseUrl) => {
    const consulta = await fetch(
      `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${procedimento._id}`,
    );
    assert.equal(consulta.status, 200);
    assert.equal((await consulta.json()).horarios.length, 3);

    const pedido = await fetch(`${baseUrl}/api/agendamentos`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        procedimentoId: procedimento._id.toString(),
        paciente: { nome: 'Paciente Integração', telefone: '11999990000' },
        inicio: inicio.toISOString(),
        consentimento: true,
      }),
    });
    assert.equal(pedido.status, 201);
    const agendamento = await pedido.json();
    assert.equal(agendamento.status, 'pendente');
    assert.equal(agendamento.dentistaId, dentista._id.toString());
    assert.equal(await Agendamento.countDocuments({ ocupaAgenda: true }), 1);

    const horariosDepoisDaReserva = await fetch(
      `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${procedimento._id}`,
    );
    assert.deepEqual(
      (await horariosDepoisDaReserva.json()).horarios.map((slot) => slot.inicio),
      [new Date(`${data}T09:00:00-03:00`).toISOString()],
    );

    const cookie = await login(baseUrl);
    const aprovado = await fetch(`${baseUrl}/admin/agendamentos/${agendamento._id}/status`, {
      method: 'PATCH',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'aprovado' }),
    });
    assert.equal(aprovado.status, 200);

    const cancelado = await fetch(`${baseUrl}/admin/agendamentos/${agendamento._id}/status`, {
      method: 'PATCH',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'cancelado' }),
    });
    assert.equal(cancelado.status, 200);
    assert.equal((await Agendamento.findById(agendamento._id)).ocupaAgenda, false);

    const horariosLiberados = await fetch(
      `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${procedimento._id}`,
    );
    assert.equal((await horariosLiberados.json()).horarios.length, 3);
  });
});

test('índice único impede reserva dupla e status recusado libera os mesmos slots', async () => {
  const { procedimento, dentista, inicio } = await seedSchedule({ duracaoMin: 30, fim: '09:00' });
  const baseDocumento = {
    dentistaId: dentista._id,
    procedimentoId: procedimento._id,
    duracaoMin: 30,
    paciente: { nome: 'Paciente Integração', telefone: '11999990000' },
    inicio,
    fim: new Date(inicio.getTime() + 30 * 60_000),
    slots: [inicio],
    status: 'pendente',
    consentimentoEm: new Date(),
  };
  const primeiro = await Agendamento.create(baseDocumento);
  await assert.rejects(
    Agendamento.create(baseDocumento),
    (error) => error.code === 11000,
  );

  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl);
    const recusado = await fetch(`${baseUrl}/admin/agendamentos/${primeiro._id}/status`, {
      method: 'PATCH',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ status: 'recusado' }),
    });
    assert.equal(recusado.status, 200);
    assert.equal((await Agendamento.findById(primeiro._id)).ocupaAgenda, false);

    const novaReserva = await Agendamento.create({
      ...baseDocumento,
      paciente: { nome: 'Outro Paciente', telefone: '11988880000' },
    });
    assert.equal(novaReserva.status, 'pendente');
    assert.equal(await Agendamento.countDocuments({ ocupaAgenda: true }), 1);
  });
});

test('rotas administrativas persistem procedimento, dentista e bloqueio', async () => {
  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl);
    const procedureResponse = await fetch(`${baseUrl}/admin/procedimentos`, {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({ nome: 'Limpeza', descricao: 'Limpeza preventiva', duracaoMin: 60 }),
    });
    assert.equal(procedureResponse.status, 201);
    const procedimento = await procedureResponse.json();
    assert.ok(await Procedimento.findById(procedimento._id));

    const dentistResponse = await fetch(`${baseUrl}/admin/dentistas`, {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({
        nome: 'Dr. Persistência',
        cro: 'CRO-SP 90002',
        descricao: 'Dentista de teste',
        expediente: [{ diaSemana: 1, inicio: '08:00', fim: '12:00' }],
      }),
    });
    assert.equal(dentistResponse.status, 201);
    const dentista = await dentistResponse.json();
    assert.ok(await Dentista.findById(dentista._id));

    const data = mondayDate();
    const blockResponse = await fetch(`${baseUrl}/admin/bloqueios`, {
      method: 'POST',
      headers: { cookie, 'content-type': 'application/json' },
      body: JSON.stringify({
        dentistaId: dentista._id,
        inicio: `${data}T08:00:00-03:00`,
        fim: `${data}T09:00:00-03:00`,
        motivo: 'Folga',
      }),
    });
    assert.equal(blockResponse.status, 201);
    const bloqueio = await blockResponse.json();
    assert.ok(await Bloqueio.findById(bloqueio._id));
  });
});

test('desativar dentista preserva registro e referência histórica enquanto o detalhe público retorna 404', async () => {
  const { procedimento, dentista, inicio } = await seedSchedule()
  const agendamento = await Agendamento.create({
    dentistaId: dentista._id,
    procedimentoId: procedimento._id,
    duracaoMin: procedimento.duracaoMin,
    paciente: { nome: 'Paciente histórico', telefone: '11999990000' },
    inicio,
    fim: new Date(inicio.getTime() + procedimento.duracaoMin * 60_000),
    slots: [inicio],
    consentimentoEm: new Date(),
  })

  await withServer(async (baseUrl) => {
    const cookie = await login(baseUrl)
    const desativacao = await fetch(`${baseUrl}/admin/dentistas/${dentista._id}`, {
      method: 'DELETE',
      headers: { cookie },
    })
    assert.equal(desativacao.status, 200)
    assert.equal((await desativacao.json()).ativo, false)
    assert.equal(await Dentista.countDocuments({ _id: dentista._id }), 1)
    assert.equal((await Agendamento.findById(agendamento._id)).dentistaId.toString(), dentista._id.toString())

    const detalhePublico = await fetch(`${baseUrl}/api/dentistas/${dentista._id}`)
    assert.equal(detalhePublico.status, 404)

    const detalheAdmin = await fetch(`${baseUrl}/admin/dentistas/${dentista._id}`, { headers: { cookie } })
    assert.equal(detalheAdmin.status, 200)
    assert.equal((await detalheAdmin.json()).ativo, false)
  })
})
