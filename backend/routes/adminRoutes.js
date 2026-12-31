import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';
import asyncHandler from '../middlewares/asyncHandler.js';
import {
  adminJwtConfig,
  cookieAdminNome,
  opcoesCookieAdmin,
} from '../middlewares/protegerAdmin.js';
import { verificarCredenciaisAdmin } from '../config/adminAuth.js';
import { atualizarStatusAgendamento, reatribuirDentistaAgendamento } from '../controllers/agendamentoController.js';
import {
  listarAgendamentos,
  obterAgendamento,
} from '../controllers/agendamentoController.js';
import {
  listarTodosProcedimentos,
  obterProcedimento,
  criarProcedimento,
  atualizarProcedimento,
  removerProcedimento,
} from '../controllers/procedimentoController.js';
import {
  listarTodosDentistas,
  obterDentista,
  criarDentista,
  atualizarDentista,
  removerDentista,
} from '../controllers/dentistaController.js';
import {
  listarBloqueios,
  criarBloqueio,
  removerBloqueio,
} from '../controllers/bloqueioController.js';
import {
  validarConsultaAdminAgendamentos,
  validarAtualizacaoStatusAgendamento,
  validarReatribuicaoDentistaAgendamento,
  validarCriacaoBloqueio,
  validarDentista,
  validarId,
  validarProcedimento,
} from '../middlewares/validarEntrada.js';
import { MongoOrMemoryRateLimitStore } from '../middlewares/rateLimitStore.js';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const oitoHorasMs = 8 * 60 * 60 * 1000;

function erroValidacao(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function validarLogin(req, _res, next) {
  const body = req.body;
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return next(erroValidacao('Envie e-mail e senha em um objeto JSON.'));
  }

  const campos = Object.keys(body);
  if (campos.some((campo) => !['email', 'senha'].includes(campo))) {
    return next(erroValidacao('A requisição contém campos não permitidos.'));
  }
  if (
    typeof body.email !== 'string' ||
    body.email.trim().length > 254 ||
    !emailRegex.test(body.email.trim()) ||
    typeof body.senha !== 'string' ||
    body.senha.length === 0 ||
    Buffer.byteLength(body.senha, 'utf8') > 72
  ) {
    return next(erroValidacao('Informe um e-mail e uma senha válidos.'));
  }

  req.loginAdmin = {
    email: body.email.trim().toLowerCase(),
    senha: body.senha,
  };
  return next();
}

function criarLoginLimiter() {
  return rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { message: 'Limite de tentativas de login atingido. Aguarde o término da janela de 5 minutos para tentar novamente.' },
    store: new MongoOrMemoryRateLimitStore('admin-login'),
  });
}

export function createAdminRouter() {
  const router = Router();
  const loginLimiter = criarLoginLimiter();

  router.post(
    '/login',
    loginLimiter,
    validarLogin,
    asyncHandler(async (req, res) => {
      const emailAdmin = await verificarCredenciaisAdmin(req.loginAdmin.email, req.loginAdmin.senha);
      if (!emailAdmin) throw erroValidacao('E-mail ou senha incorretos.', 401);

      const token = jwt.sign(
        { email: emailAdmin },
        process.env.JWT_SECRET,
        {
          algorithm: 'HS256',
          subject: 'admin',
          issuer: adminJwtConfig.issuer,
          audience: adminJwtConfig.audience,
          expiresIn: '8h',
        },
      );

      res.cookie(cookieAdminNome, token, { ...opcoesCookieAdmin, maxAge: oitoHorasMs });
      res.status(200).json({ message: 'Login realizado com sucesso.' });
    }),
  );

  router.post('/logout', (_req, res) => {
    res.clearCookie(cookieAdminNome, opcoesCookieAdmin);
    res.status(200).json({ message: 'Logout realizado com sucesso.' });
  });

  router.get('/me', (req, res) => {
    res.status(200).json({ admin: { email: req.admin.email } });
  });

  router.get('/procedimentos', listarTodosProcedimentos);
  router.post('/procedimentos', validarProcedimento(), criarProcedimento);
  router.get('/procedimentos/:id', validarId(), obterProcedimento);
  router.patch('/procedimentos/:id', validarId(), validarProcedimento(true), atualizarProcedimento);
  router.delete('/procedimentos/:id', validarId(), removerProcedimento);

  router.get('/dentistas', listarTodosDentistas);
  router.post('/dentistas', validarDentista(), criarDentista);
  router.get('/dentistas/:id', validarId(), obterDentista);
  router.patch('/dentistas/:id', validarId(), validarDentista(true), atualizarDentista);
  router.delete('/dentistas/:id', validarId(), removerDentista);

  router.get('/agendamentos', validarConsultaAdminAgendamentos, listarAgendamentos);
  router.get('/agendamentos/:id', validarId(), obterAgendamento);
  router.patch(
    '/agendamentos/:id/status',
    validarId(),
    validarAtualizacaoStatusAgendamento,
    atualizarStatusAgendamento,
  );
  router.patch(
    '/agendamentos/:id/dentista',
    validarId(),
    validarReatribuicaoDentistaAgendamento,
    reatribuirDentistaAgendamento,
  );

  router.get('/bloqueios', listarBloqueios);
  router.post('/bloqueios', validarCriacaoBloqueio, criarBloqueio);
  router.delete('/bloqueios/:id', validarId(), removerBloqueio);

  return router;
}
