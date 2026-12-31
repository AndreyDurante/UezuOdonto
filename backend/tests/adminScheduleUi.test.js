import assert from 'node:assert/strict';
import test from 'node:test';
import {
  dataAgendaParaIntervalo,
  formatarDataHoraSaoPaulo,
  STATUS_TRANSITIONS,
} from '../../src/services/adminSchedule.js';

test('o filtro diário abrange o dia civil de São Paulo e exclui a meia-noite seguinte', () => {
  const { de, ate } = dataAgendaParaIntervalo('2026-12-29');
  assert.equal(de, '2026-12-29T03:00:00.000Z');
  assert.equal(ate, '2026-12-30T02:59:59.999Z');
});

test('horários da agenda são exibidos no fuso de São Paulo', () => {
  assert.match(formatarDataHoraSaoPaulo('2026-12-29T15:30:00.000Z'), /12:30/);
});

test('a UI só oferece as transições de status definidas pelo backend', () => {
  assert.deepEqual(STATUS_TRANSITIONS.pendente, ['aprovado', 'recusado', 'cancelado']);
  assert.deepEqual(STATUS_TRANSITIONS.aprovado, ['cancelado', 'concluido']);
  assert.deepEqual(STATUS_TRANSITIONS.recusado, []);
  assert.deepEqual(STATUS_TRANSITIONS.cancelado, []);
  assert.deepEqual(STATUS_TRANSITIONS.concluido, []);
});
