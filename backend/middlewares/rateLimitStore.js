import { createHash } from 'node:crypto';
import mongoose from 'mongoose';
import { MemoryStore } from 'express-rate-limit';
import { logger } from '../config/logger.js';

export class MongoOrMemoryRateLimitStore extends MemoryStore {
  constructor(prefix, connection = mongoose.connection) {
    super();
    this.prefix = prefix;
    this.connection = connection;
    this.windowMs = 15 * 60 * 1000;
    this.indexedDatabase = null;
    this.indexPromise = null;
    this.warnedMongoFailure = false;
  }

  init(options) {
    this.windowMs = options.windowMs;
    super.init(options);
  }

  async increment(key) {
    const database = this.connection.readyState === 1 ? this.connection.db : null;
    if (!database) return super.increment(key);

    try {
      const collection = database.collection('api_rate_limits');
      await this.ensureExpiryIndex(database, collection);
      const id = createHash('sha256').update(`${this.prefix}:${key}`).digest('hex');
      const now = new Date();
      const expiresAt = new Date(now.getTime() + this.windowMs);
      const pipeline = [
        {
          $set: {
            hits: {
              $cond: [
                { $gt: ['$expiresAt', now] },
                { $add: [{ $ifNull: ['$hits', 0] }, 1] },
                1,
              ],
            },
            expiresAt: {
              $cond: [{ $gt: ['$expiresAt', now] }, '$expiresAt', expiresAt],
            },
          },
        },
      ];

      let result;
      try {
        result = await collection.findOneAndUpdate(
          { _id: id },
          pipeline,
          { upsert: true, returnDocument: 'after' },
        );
      } catch (error) {
        if (error.code !== 11000) throw error;
        result = await collection.findOneAndUpdate(
          { _id: id },
          pipeline,
          { returnDocument: 'after' },
        );
      }

      const record = result?.value ?? result;
      if (!record) throw new Error('MongoDB não retornou o contador do rate limit.');
      this.warnedMongoFailure = false;
      return { totalHits: record.hits, resetTime: record.expiresAt };
    } catch (error) {
      if (!this.warnedMongoFailure) {
        logger.warn({ errorName: error.name }, 'Rate limit Mongo indisponível; usando contador local.');
        this.warnedMongoFailure = true;
      }
      return super.increment(key);
    }
  }

  async decrement(key) {
    const database = this.connection.readyState === 1 ? this.connection.db : null;
    if (!database) return super.decrement(key);

    const id = createHash('sha256').update(`${this.prefix}:${key}`).digest('hex');
    await database.collection('api_rate_limits').updateOne({ _id: id }, { $inc: { hits: -1 } });
  }

  async resetKey(key) {
    const database = this.connection.readyState === 1 ? this.connection.db : null;
    if (!database) return super.resetKey(key);

    const id = createHash('sha256').update(`${this.prefix}:${key}`).digest('hex');
    await database.collection('api_rate_limits').deleteOne({ _id: id });
  }

  async ensureExpiryIndex(database, collection) {
    if (this.indexedDatabase === database && this.indexPromise) return this.indexPromise;
    this.indexedDatabase = database;
    this.indexPromise = collection.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
    try {
      await this.indexPromise;
    } catch (error) {
      this.indexedDatabase = null;
      this.indexPromise = null;
      throw error;
    }
  }
}
