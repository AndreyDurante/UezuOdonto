import Agendamento from '../models/Agendamento.js';
import Bloqueio from '../models/Bloqueio.js';
import Dentista from '../models/Dentista.js';
import asyncHandler from '../middlewares/asyncHandler.js';

function erro(statusCode, message) {
  const result = new Error(message);
  result.statusCode = statusCode;
  return result;
}

export const listarBloqueios = asyncHandler(async (req, res) => {
  const filtro = {};
  if (req.query.dentistaId) filtro.dentistaId = req.query.dentistaId;
  const bloqueios = await Bloqueio.find(filtro).sort({ inicio: 1 });
  res.status(200).json(bloqueios);
});

export const criarBloqueio = asyncHandler(async (req, res) => {
  const inicio = new Date(req.body.inicio);
  const fim = new Date(req.body.fim);
  if (Number.isNaN(inicio.getTime()) || Number.isNaN(fim.getTime()) || fim <= inicio) {
    throw erro(400, 'Informe um intervalo válido para o bloqueio.');
  }

  const dentista = await Dentista.findOne({ _id: req.body.dentistaId, ativo: true });
  if (!dentista) throw erro(404, 'Dentista não encontrado ou inativo.');

  const conflito = await Agendamento.exists({
    dentistaId: dentista._id,
    ocupaAgenda: true,
    inicio: { $lt: fim },
    fim: { $gt: inicio },
  });
  if (conflito) throw erro(409, 'O intervalo já contém um agendamento ativo.');

  const bloqueio = await Bloqueio.create({ ...req.body, inicio, fim });
  res.status(201).json(bloqueio);
});

export const removerBloqueio = asyncHandler(async (req, res) => {
  const bloqueio = await Bloqueio.findByIdAndDelete(req.params.id);
  if (!bloqueio) throw erro(404, 'Bloqueio não encontrado.');
  res.status(200).json({ message: 'Bloqueio removido.' });
});
