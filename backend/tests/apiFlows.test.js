import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createApp } from '../app.js';
import { transicoesAgendamento } from '../config/transicoesAgendamento.js';
import { assertRuntimeConfig } from '../config/runtimeConfig.js';
import { logger } from '../config/logger.js';
import { closeServerGracefully } from '../config/shutdown.js';
import Agendamento from '../models/Agendamento.js';
import Bloqueio from '../models/Bloqueio.js';
import Dentista from '../models/Dentista.js';
import Procedimento from '../models/Procedimento.js';

process.env.JWT_SECRET = 'api-flow-test-secret-with-at-least-thirty-two-characters';
logger.level = 'silent';

const idProcedimento = new mongoose.Types.ObjectId();
const idDentistaA = new mongoose.Types.ObjectId();
const idDentistaB = new mongoose.Types.ObjectId();
const idAgendamento = new mongoose.Types.ObjectId();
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

function queryWithSelect(result) {
  return { select: async () => result };
}

function queryWithPopulate(result) {
  const query = {
    populate() {
      return this;
    },
    sort: async () => result,
    then(resolve, reject) {
      return Promise.resolve(result).then(resolve, reject);
    },
  };
  return query;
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

function proximaDataPara(diaSemana) {
  const data = new Date('2030-01-01T12:00:00Z');
  while (data.getUTCDay() !== diaSemana) data.setUTCDate(data.getUTCDate() + 1);
  return data.toISOString().slice(0, 10);
}

function intervaloLocal(data, horaInicio, horaFim) {
  return {
    inicio: new Date(`${data}T${horaInicio}:00-03:00`),
    fim: new Date(`${data}T${horaFim}:00-03:00`),
  };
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

test('consulta disponibilidade respeita duração, expediente, agendamentos e bloqueios', async () => {
  const data = proximaDataPara(1);
  const agendamentoOcupado = intervaloLocal(data, '08:00', '09:00');
  const bloqueioDentistaB = intervaloLocal(data, '09:30', '10:00');
  const dentistas = [
    {
      _id: idDentistaA,
      nome: 'Dra. Ana',
      cro: 'CRO-A',
      expediente: [{ diaSemana: 1, inicio: '08:00', fim: '11:00' }],
    },
    {
      _id: idDentistaB,
      nome: 'Dr. Bruno',
      cro: 'CRO-B',
      expediente: [{ diaSemana: 1, inicio: '08:00', fim: '11:00' }],
    },
  ];
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 60, ativo: true })],
      [Dentista, 'find', () => queryWithSort(dentistas)],
      [Agendamento, 'find', () => queryWithSelect([
        { dentistaId: idDentistaA, ...agendamentoOcupado },
      ])],
      [Bloqueio, 'find', () => queryWithSelect([
        { dentistaId: idDentistaB, ...bloqueioDentistaB },
      ])],
    ],
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${idProcedimento}`,
      );
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(body.duracaoMin, 60);
      assert.deepEqual(
        body.horarios.map((slot) => ({
          hora: new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/Sao_Paulo',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
          }).format(new Date(slot.inicio)),
          profissionais: slot.dentistas.map((dentista) => dentista.nome),
        })),
        [
          { hora: '08:00', profissionais: ['Dr. Bruno'] },
          { hora: '08:30', profissionais: ['Dr. Bruno'] },
          { hora: '09:00', profissionais: ['Dra. Ana'] },
          { hora: '09:30', profissionais: ['Dra. Ana'] },
          { hora: '10:00', profissionais: ['Dra. Ana', 'Dr. Bruno'] },
        ],
      );
    },
  );
});

test('consulta disponibilidade filtra dentista, limita expediente à clínica e mantém o fuso de São Paulo', async () => {
  const data = proximaDataPara(1);
  const dentistaSelecionada = {
    _id: idDentistaA,
    nome: 'Dra. Ana',
    cro: 'CRO-A',
    expediente: [{ diaSemana: 1, inicio: '07:00', fim: '19:00' }],
  };
  let filtroConsultado;
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 90, ativo: true })],
      [Dentista, 'find', (filtro) => {
        filtroConsultado = filtro;
        return queryWithSort([dentistaSelecionada]);
      }],
      [Agendamento, 'find', () => queryWithSelect([])],
      [Bloqueio, 'find', () => queryWithSelect([])],
    ],
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${idProcedimento}&dentistaId=${idDentistaA}`,
      );
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.equal(filtroConsultado._id, idDentistaA.toString());
      assert.equal(body.horarios[0].inicio, `${data}T11:00:00.000Z`);
      assert.equal(body.horarios.at(-1).inicio, `${data}T19:30:00.000Z`);
      assert.ok(body.horarios.every((slot) => slot.dentistas.length === 1));
    },
  );
});

test('consulta disponibilidade rejeita hoje passado no fuso da clínica', async () => {
  await withServer([], async (baseUrl) => {
    const response = await fetch(
      `${baseUrl}/api/agendamentos/disponiveis?data=2020-01-01&procedimentoId=${idProcedimento}`,
    );
    assert.equal(response.status, 400);
  });
});

test('consulta disponibilidade nunca retorna domingo mesmo com expediente cadastrado', async () => {
  const data = proximaDataPara(0);
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 30, ativo: true })],
      [Dentista, 'find', () => queryWithSort([{
        _id: idDentistaA,
        expediente: [{ diaSemana: 0, inicio: '08:00', fim: '18:00' }],
      }])],
    ],
    async (baseUrl) => {
      const response = await fetch(
        `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${idProcedimento}`,
      );
      assert.equal(response.status, 200);
      assert.deepEqual((await response.json()).horarios, []);
    },
  );
});

test('consulta disponibilidade rejeita query inválida e dentista inativo', async () => {
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 30 })],
      [Dentista, 'find', () => queryWithSort([])],
    ],
    async (baseUrl) => {
      const data = proximaDataPara(1);
      const semProcedimento = await fetch(`${baseUrl}/api/agendamentos/disponiveis?data=${data}`);
      assert.equal(semProcedimento.status, 400);

      const dataInvalida = await fetch(
        `${baseUrl}/api/agendamentos/disponiveis?data=2030-02-30&procedimentoId=${idProcedimento}`,
      );
      assert.equal(dataInvalida.status, 400);

      const dentistaAusente = await fetch(
        `${baseUrl}/api/agendamentos/disponiveis?data=${data}&procedimentoId=${idProcedimento}&dentistaId=${idDentistaA}`,
      );
      assert.equal(dentistaAusente.status, 404);
    },
  );
});

test('POST agendamento valida os dados e cria solicitação pendente com dentista automático', async () => {
  const data = proximaDataPara(1);
  const inicio = new Date(`${data}T08:00:00-03:00`);
  const dentista = {
    _id: idDentistaA,
    nome: 'Dra. Ana',
    expediente: [{ diaSemana: 1, inicio: '08:00', fim: '12:00' }],
  };
  let documentoCriado;
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 60, ativo: true })],
      [Dentista, 'find', () => queryWithSort([dentista])],
      [Agendamento, 'exists', async () => null],
      [Bloqueio, 'exists', async () => null],
      [Agendamento, 'create', async (documento) => {
        documentoCriado = documento;
        return { _id: idAgendamento, ...documento };
      }],
    ],
    async (baseUrl) => {
      const resposta = await fetch(`${baseUrl}/api/agendamentos`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          procedimentoId: idProcedimento.toString(),
          paciente: { nome: 'Pessoa Teste', telefone: '+55 (11) 99999-0000', email: '' },
          inicio: inicio.toISOString(),
          consentimento: true,
        }),
      });
      assert.equal(resposta.status, 201);
      const body = await resposta.json();
      assert.equal(body.status, 'pendente');
      assert.equal(body.dentistaId, idDentistaA.toString());
      assert.equal(documentoCriado.duracaoMin, 60);
      assert.equal(documentoCriado.slots.length, 2);
      assert.ok(documentoCriado.consentimentoEm instanceof Date);
    },
  );
});

test('POST agendamento rejeita entrada inválida e conflito de horário', async () => {
  const data = proximaDataPara(1);
  const dentista = {
    _id: idDentistaA,
    expediente: [{ diaSemana: 1, inicio: '08:00', fim: '12:00' }],
  };
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 30, ativo: true })],
      [Dentista, 'find', () => queryWithSort([dentista])],
      [Agendamento, 'exists', async () => ({ _id: idAgendamento })],
      [Bloqueio, 'exists', async () => null],
    ],
    async (baseUrl) => {
      const entradaInvalida = await fetch(`${baseUrl}/api/agendamentos`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ procedimentoId: 'ruim' }),
      });
      assert.equal(entradaInvalida.status, 400);

      const semConsentimento = await fetch(`${baseUrl}/api/agendamentos`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          procedimentoId: idProcedimento.toString(),
          paciente: { nome: 'Pessoa Teste', telefone: '11999990000' },
          inicio: `${data}T08:00:00-03:00`,
          consentimento: false,
        }),
      });
      assert.equal(semConsentimento.status, 400);

      const horarioOcupado = await fetch(`${baseUrl}/api/agendamentos`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          procedimentoId: idProcedimento.toString(),
          paciente: { nome: 'Pessoa Teste', telefone: '11999990000' },
          inicio: `${data}T08:00:00-03:00`,
          consentimento: true,
        }),
      });
      assert.equal(horarioOcupado.status, 409);
    },
  );
});

test('POST agendamento tenta outro dentista após conflito de índice concorrente', async () => {
  const data = proximaDataPara(1);
  const dentistas = [
    {
      _id: idDentistaA,
      expediente: [{ diaSemana: 1, inicio: '08:00', fim: '12:00' }],
    },
    {
      _id: idDentistaB,
      expediente: [{ diaSemana: 1, inicio: '08:00', fim: '12:00' }],
    },
  ];
  const dentistasTentados = [];
  await withServer(
    [
      [Procedimento, 'findOne', async () => ({ _id: idProcedimento, duracaoMin: 30, ativo: true })],
      [Dentista, 'find', () => queryWithSort(dentistas)],
      [Agendamento, 'exists', async () => null],
      [Bloqueio, 'exists', async () => null],
      [Agendamento, 'create', async (documento) => {
        dentistasTentados.push(documento.dentistaId.toString());
        if (documento.dentistaId.equals(idDentistaA)) {
          const conflitoDeIndice = new Error('duplicate key');
          conflitoDeIndice.code = 11000;
          throw conflitoDeIndice;
        }
        return { _id: idAgendamento, ...documento };
      }],
    ],
    async (baseUrl) => {
      const resposta = await fetch(`${baseUrl}/api/agendamentos`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          procedimentoId: idProcedimento.toString(),
          paciente: { nome: 'Pessoa Teste', telefone: '11999990000' },
          inicio: `${data}T08:00:00-03:00`,
          consentimento: true,
        }),
      });
      assert.equal(resposta.status, 201);
      assert.deepEqual(dentistasTentados, [idDentistaA.toString(), idDentistaB.toString()]);
      assert.equal((await resposta.json()).dentistaId, idDentistaB.toString());
    },
  );
});

test('PATCH status permite pendente para aprovado e é idempotente', async () => {
  let statusAtual = 'pendente';
  let chamadasAtualizacao = 0;
  await withServer(
    [
      [Agendamento, 'findById', async () => ({ _id: idAgendamento, status: statusAtual })],
      [Agendamento, 'findOneAndUpdate', async (_filtro, atualizacao) => {
        chamadasAtualizacao += 1;
        statusAtual = atualizacao.$set.status;
        return { _id: idAgendamento, status: statusAtual };
      }],
    ],
    async (baseUrl) => {
      const cookie = adminCookie();
      const resposta = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/status`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'aprovado' }),
      });
      assert.equal(resposta.status, 200);
      assert.equal((await resposta.json()).status, 'aprovado');
      assert.equal(chamadasAtualizacao, 1);

      const repetido = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/status`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'aprovado' }),
      });
      assert.equal(repetido.status, 200);
      assert.equal(chamadasAtualizacao, 1);
    },
  );
});

test('matriz de transições contém somente os caminhos previstos', () => {
  assert.deepEqual(transicoesAgendamento, {
    pendente: ['aprovado', 'recusado', 'cancelado'],
    aprovado: ['cancelado', 'concluido'],
    recusado: [],
    cancelado: [],
    concluido: [],
  });
});

test('PATCH status bloqueia transição inválida e impede atualização concorrente silenciosa', async () => {
  let statusAtual = 'recusado';
  let chamadasAtualizacao = 0;
  await withServer(
    [
      [Agendamento, 'findById', async () => ({ _id: idAgendamento, status: statusAtual })],
      [Agendamento, 'findOneAndUpdate', async () => {
        chamadasAtualizacao += 1;
        return null;
      }],
    ],
    async (baseUrl) => {
      const cookie = adminCookie();
      const encerrado = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/status`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'aprovado' }),
      });
      assert.equal(encerrado.status, 409);
      assert.equal(chamadasAtualizacao, 0);

      statusAtual = 'pendente';
      const concorrente = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/status`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'recusado' }),
      });
      assert.equal(concorrente.status, 409);
      assert.equal(chamadasAtualizacao, 1);
    },
  );
});

test('PATCH status exige autenticação, valida o corpo e retorna 404 para ID ausente', async () => {
  await withServer(
    [
      [Agendamento, 'findById', async () => null],
    ],
    async (baseUrl) => {
      const semCookie = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/status`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'aprovado' }),
      });
      assert.equal(semCookie.status, 401);

      const cookie = adminCookie();
      const statusInvalido = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/status`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'concluido', ocupaAgenda: false }),
      });
      assert.equal(statusInvalido.status, 400);

      const ausente = await fetch(`${baseUrl}/admin/agendamentos/${idInexistente}/status`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ status: 'aprovado' }),
      });
      assert.equal(ausente.status, 404);
    },
  );
});

test('PATCH dentista reatribui pendente e bloqueia dentista ausente, inativo, conflito e corrida do índice', async () => {
  let current = { _id: idAgendamento, status: 'pendente', dentistaId: idDentistaA, inicio: new Date('2030-01-07T13:00:00Z'), fim: new Date('2030-01-07T14:00:00Z') };
  const expedient = [{ diaSemana: 1, inicio: '09:00', fim: '12:00' }];
  let dentist = { _id: idDentistaB, ativo: true, expediente: expedient };
  let conflict = false;
  let blocked = false;
  let duplicate = false;
  let updates = 0;
  await withServer([
    [Agendamento, 'findById', async () => current],
    [Dentista, 'findOne', async () => dentist?.ativo ? dentist : null],
    [Agendamento, 'exists', async () => conflict],
    [Bloqueio, 'exists', async () => blocked],
    [Agendamento, 'findOneAndUpdate', async (_filter, update) => {
      updates += 1;
      if (duplicate) { const error = new Error('duplicate'); error.code = 11000; throw error; }
      current = { ...current, dentistaId: update.$set.dentistaId };
      return current;
    }],
  ], async (baseUrl) => {
    const cookie = adminCookie();
    const patch = (dentistaId) => fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}/dentista`, {
      method: 'PATCH', headers: { cookie, 'content-type': 'application/json' }, body: JSON.stringify({ dentistaId }),
    });

    const sucesso = await patch(idDentistaB.toString());
    assert.equal(sucesso.status, 200);
    assert.equal((await sucesso.json()).dentistaId.toString(), idDentistaB.toString());

    dentist = { _id: idDentistaA, ativo: true, expediente: [{ diaSemana: 1, inicio: '10:30', fim: '12:00' }] };
    assert.equal((await patch(idDentistaA.toString())).status, 409);
    dentist = { _id: idDentistaA, ativo: true, expediente: expedient };
    blocked = true;
    assert.equal((await patch(idDentistaA.toString())).status, 409);
    blocked = false;

    conflict = true;
    assert.equal((await patch(idDentistaA.toString())).status, 409);
    conflict = false;

    dentist = null;
    current = { ...current, dentistaId: idDentistaA };
    assert.equal((await patch(idDentistaA.toString())).status, 404);
    dentist = { _id: idDentistaA, ativo: true, expediente: expedient };

    dentist = { _id: idDentistaA, ativo: false, expediente: expedient };
    assert.equal((await patch(idDentistaA.toString())).status, 404);
    dentist = { _id: idDentistaA, ativo: true, expediente: expedient };
    const sameDentist = await patch(idDentistaA.toString());
    assert.equal(sameDentist.status, 200);
    assert.equal(updates, 1);

    current = { ...current, status: 'aprovado' };
    assert.equal((await patch(idDentistaA.toString())).status, 409);
    current = { ...current, status: 'pendente' };

    duplicate = true;
    current = { ...current, dentistaId: idDentistaB };
    assert.equal((await patch(idDentistaA.toString())).status, 409);
    assert.equal(updates, 2);
  });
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
        body: JSON.stringify({ nome: 'A', descricao: 'Curta', duracaoMin: 0 }),
      });
      assert.equal(inválido.status, 400);

      const criado = await fetch(`${baseUrl}/admin/procedimentos`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ nome: 'Limpeza', descricao: 'Procedimento de prevenção', duracaoMin: 60 }),
      });
      assert.equal(criado.status, 201);

      const atualizado = await fetch(`${baseUrl}/admin/procedimentos/${idProcedimento}`, {
        method: 'PATCH',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({ duracaoMin: 90 }),
      });
      assert.equal(atualizado.status, 200);
      assert.equal((await atualizado.json()).duracaoMin, 90);

      const removido = await fetch(`${baseUrl}/admin/procedimentos/${idProcedimento}`, {
        method: 'DELETE',
        headers: { cookie },
      });
      assert.equal(removido.status, 200);
      assert.equal((await removido.json()).ativo, false);
    },
  );
});

test('admin gerencia dentistas e valida expediente', async () => {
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
          cro: 'CRO-SP 1',
          descricao: 'Profissional',
          expediente: [{ diaSemana: 1, inicio: '18:00', fim: '08:00' }],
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
          expediente: [{ diaSemana: 1, inicio: '08:00', fim: '12:00' }],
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

test('admin consulta agenda com filtros e detalhes', async () => {
  const registros = [{ _id: idAgendamento, status: 'pendente' }];
  await withServer(
    [
      [Agendamento, 'find', () => queryWithPopulate(registros)],
      [Agendamento, 'findById', () => queryWithPopulate(registros[0])],
    ],
    async (baseUrl) => {
      const cookie = adminCookie();
      const inválido = await fetch(`${baseUrl}/admin/agendamentos?status=desconhecido`, { headers: { cookie } });
      assert.equal(inválido.status, 400);

      const lista = await fetch(`${baseUrl}/admin/agendamentos?status=pendente`, { headers: { cookie } });
      assert.equal(lista.status, 200);
      assert.equal((await lista.json())[0].status, 'pendente');

      const detalhe = await fetch(`${baseUrl}/admin/agendamentos/${idAgendamento}`, { headers: { cookie } });
      assert.equal(detalhe.status, 200);
      assert.equal((await detalhe.json())._id, idAgendamento.toString());
    },
  );
});

test('admin lista, cria e remove bloqueios com validação de intervalo', async () => {
  const data = proximaDataPara(1);
  let bloqueioAtual = null;
  await withServer(
    [
      [Bloqueio, 'find', () => queryWithSort(bloqueioAtual ? [bloqueioAtual] : [])],
      [Bloqueio, 'create', async (body) => {
        bloqueioAtual = { _id: idAgendamento, ...body };
        return bloqueioAtual;
      }],
      [Bloqueio, 'findByIdAndDelete', async () => bloqueioAtual],
      [Dentista, 'findOne', async () => ({ _id: idDentistaA, ativo: true })],
      [Agendamento, 'exists', async () => null],
    ],
    async (baseUrl) => {
      const cookie = adminCookie();
      const lista = await fetch(`${baseUrl}/admin/bloqueios`, { headers: { cookie } });
      assert.equal(lista.status, 200);

      const criado = await fetch(`${baseUrl}/admin/bloqueios`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          dentistaId: idDentistaA.toString(),
          inicio: `${data}T08:00:00-03:00`,
          fim: `${data}T09:00:00-03:00`,
          motivo: 'Folga',
        }),
      });
      assert.equal(criado.status, 201);

      const intervaloInvalido = await fetch(`${baseUrl}/admin/bloqueios`, {
        method: 'POST',
        headers: { cookie, 'content-type': 'application/json' },
        body: JSON.stringify({
          dentistaId: idDentistaA.toString(),
          inicio: `${data}T09:00:00-03:00`,
          fim: `${data}T08:00:00-03:00`,
          motivo: 'Intervalo inválido',
        }),
      });
      assert.equal(intervaloInvalido.status, 400);

      const removido = await fetch(`${baseUrl}/admin/bloqueios/${idAgendamento}`, {
        method: 'DELETE',
        headers: { cookie },
      });
      assert.equal(removido.status, 200);
    },
  );
});
