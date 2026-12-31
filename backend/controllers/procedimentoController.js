import Procedimento from '../models/Procedimento.js';
import asyncHandler from '../middlewares/asyncHandler.js';

export const listarProcedimentos = asyncHandler(async (_req, res) => {
  const procedimentos = await Procedimento.find({ ativo: true }).sort({ nome: 1 });
  res.status(200).json(procedimentos);
});

export const listarTodosProcedimentos = asyncHandler(async (_req, res) => {
  const procedimentos = await Procedimento.find({}).sort({ nome: 1 });
  res.status(200).json(procedimentos);
});

export const obterProcedimento = asyncHandler(async (req, res) => {
  const procedimento = await Procedimento.findById(req.params.id);
  if (!procedimento) {
    const error = new Error('Procedimento não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(procedimento);
});

export const criarProcedimento = asyncHandler(async (req, res) => {
  const procedimento = await Procedimento.create(req.body);
  res.status(201).json(procedimento);
});

export const atualizarProcedimento = asyncHandler(async (req, res) => {
  const procedimento = await Procedimento.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!procedimento) {
    const error = new Error('Procedimento não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(procedimento);
});

export const removerProcedimento = asyncHandler(async (req, res) => {
  const procedimento = await Procedimento.findByIdAndUpdate(
    req.params.id,
    { ativo: false },
    { returnDocument: 'after', runValidators: true },
  );
  if (!procedimento) {
    const error = new Error('Procedimento não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(procedimento);
});
