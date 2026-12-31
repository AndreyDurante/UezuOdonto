import mongoose from 'mongoose';
import { app } from '../backend/app.js';
import { connectDatabase } from '../backend/config/dbConnect.js';

let conexao;

export default async function handler(req, res) {
  if (mongoose.connection.readyState !== 1) {
    conexao ??= connectDatabase().finally(() => { conexao = undefined; });
    try {
      await conexao;
    } catch (error) {
      console.error('Erro no MongoDB:', error.name, error.message);
    }
  }
  const url = new URL(req.url, 'http://localhost');
  url.searchParams.delete('path');
  req.url = url.pathname + url.search;
  delete req.query;

  return app(req, res);
}