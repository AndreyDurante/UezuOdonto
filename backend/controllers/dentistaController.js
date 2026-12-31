import Dentista from '../models/Dentista.js';
import asyncHandler from '../middlewares/asyncHandler.js';

export const listarDentistas = asyncHandler(async (_req, res) => {
  const dentistas = await Dentista.find({ ativo: true }).sort({ nome: 1 });
  res.status(200).json(dentistas);
});

export const listarTodosDentistas = asyncHandler(async (_req, res) => {
  const dentistas = await Dentista.find({}).sort({ nome: 1 });
  res.status(200).json(dentistas);
});

export const obterDentista = asyncHandler(async (req, res) => {
  const dentista = await Dentista.findById(req.params.id);
  if (!dentista) {
    const error = new Error('Dentista não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(dentista);
});

export const obterDentistaAtivo = asyncHandler(async (req, res) => {
  const dentista = await Dentista.findOne({ _id: req.params.id, ativo: true });
  if (!dentista) {
    const error = new Error('Dentista não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(dentista);
});

export const criarDentista = asyncHandler(async (req, res) => {
  const dentista = await Dentista.create(req.body);
  res.status(201).json(dentista);
});

export const atualizarDentista = asyncHandler(async (req, res) => {
  const dentista = await Dentista.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: 'after',
    runValidators: true,
  });
  if (!dentista) {
    const error = new Error('Dentista não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(dentista);
});

export const removerDentista = asyncHandler(async (req, res) => {
  const dentista = await Dentista.findByIdAndUpdate(
    req.params.id,
    { ativo: false },
    { returnDocument: 'after', runValidators: true },
  );
  if (!dentista) {
    const error = new Error('Dentista não encontrado.');
    error.statusCode = 404;
    throw error;
  }

  res.status(200).json(dentista);
});
