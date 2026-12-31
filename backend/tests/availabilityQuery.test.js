import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildAvailabilityQuery,
  resolveDentistaId,
} from '../../src/services/availabilityQuery.js';

test('availability query sends selected dentist using the API parameter name', () => {
  const query = buildAvailabilityQuery({
    data: '2030-01-07',
    procedimentoId: 'procedure-id',
    dentistaId: 'dentist-id',
  });

  assert.equal(query.get('dentistaId'), 'dentist-id');
  assert.equal(query.has('dentistId'), false);
});

test('availability query omits dentist when Sem preferência is selected', () => {
  const query = buildAvailabilityQuery({
    data: '2030-01-07',
    procedimentoId: 'procedure-id',
    dentistaId: 'sem-preferencia',
  });

  assert.equal(query.has('dentistaId'), false);
});

test('displayed dentist fallback and effective dentist selection stay consistent', () => {
  const dentists = [{ _id: 'active-dentist' }];

  assert.equal(resolveDentistaId('active-dentist', dentists), 'active-dentist');
  assert.equal(resolveDentistaId('removed-dentist', dentists), 'sem-preferencia');
});
