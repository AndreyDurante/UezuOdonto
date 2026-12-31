import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MongoOrMemoryRateLimitStore } from '../middlewares/rateLimitStore.js';

test('rate limit usa Mongo compartilhado e expira os contadores', async () => {
  let hits = 0;
  let indexesCriados = 0;
  let idArmazenado;
  const expiracao = new Date(Date.now() + 60_000);
  const collection = {
    async createIndex() {
      indexesCriados += 1;
      return 'expiresAt_1';
    },
    async findOneAndUpdate(filtro, _pipeline, opcoes) {
      idArmazenado = filtro._id;
      assert.equal(opcoes.upsert, true);
      hits += 1;
      return { _id: filtro._id, hits, expiresAt: expiracao };
    },
    async updateOne() {
      return { modifiedCount: 1 };
    },
    async deleteOne() {
      return { deletedCount: 1 };
    },
  };
  const store = new MongoOrMemoryRateLimitStore('test', {
    readyState: 1,
    db: { collection: () => collection },
  });
  store.init({ windowMs: 60_000 });

  try {
    const primeiro = await store.increment('192.0.2.1');
    const segundo = await store.increment('192.0.2.1');
    assert.equal(primeiro.totalHits, 1);
    assert.equal(segundo.totalHits, 2);
    assert.equal(primeiro.resetTime, expiracao);
    assert.notEqual(idArmazenado, '192.0.2.1');
    assert.equal(indexesCriados, 1);
    await store.decrement('192.0.2.1');
    await store.resetKey('192.0.2.1');
  } finally {
    store.shutdown();
  }
});

test('rate limit usa armazenamento em memória sem MongoDB', async () => {
  const store = new MongoOrMemoryRateLimitStore('test', { readyState: 0 });
  store.init({ windowMs: 60_000 });
  try {
    const primeiro = await store.increment('local-client');
    const segundo = await store.increment('local-client');
    assert.equal(primeiro.totalHits, 1);
    assert.equal(segundo.totalHits, 2);
  } finally {
    store.shutdown();
  }
});
