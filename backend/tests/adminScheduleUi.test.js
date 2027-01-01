import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const adminPage = await readFile(new URL('../../src/pages/AdminPage.jsx', import.meta.url), 'utf8');
const adminApi = await readFile(new URL('../../src/services/adminApi.js', import.meta.url), 'utf8');
const dentistsApi = await readFile(new URL('../../src/services/dentistasApi.js', import.meta.url), 'utf8');
const proceduresApi = await readFile(new URL('../../src/services/procedimentosApi.js', import.meta.url), 'utf8');

test('admin frontend retains administrator login and logout', () => {
  assert.match(adminPage, /entrarAdmin\(email, senha\)/);
  assert.match(adminPage, /obterSessaoAdmin\(\)/);
  assert.match(adminPage, /sairAdmin\(\)/);
  assert.match(adminApi, /\/admin\/login/);
  assert.match(adminApi, /\/admin\/logout/);
});

test('admin frontend retains dentist and procedure management', () => {
  for (const operation of ['listarDentistasAdmin', 'criarDentista', 'atualizarDentista', 'desativarDentista']) {
    assert.match(dentistsApi, new RegExp(`export function ${operation}\\b`));
    assert.match(adminPage, new RegExp(`\\b${operation}\\(`));
  }
  for (const operation of ['listarProcedimentosAdmin', 'criarProcedimento', 'atualizarProcedimento', 'desativarProcedimento']) {
    assert.match(proceduresApi, new RegExp(`export function ${operation}\\b`));
    assert.match(adminPage, new RegExp(`\\b${operation}\\(`));
  }
  assert.match(adminPage, /Especialidades/);
  assert.doesNotMatch(adminPage, /durationMin|duracaoMin/);
});

test('admin frontend contains no appointment or schedule controls', () => {
  assert.doesNotMatch(adminPage, /admin\/agendamentos|admin\/bloqueios|STATUS_TRANSITIONS|listAgendamentos|expediente semanal|Expediente semanal|agenda-date|pendentes/i);
  assert.doesNotMatch(adminApi, /agendamentos|bloqueios/);
});
