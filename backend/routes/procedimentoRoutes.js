import { Router } from 'express';
import {
  listarProcedimentos,
  obterProcedimento,
} from '../controllers/procedimentoController.js';
import { validarId } from '../middlewares/validarEntrada.js';

const router = Router();

router.get('/', listarProcedimentos);
router.get('/:id', validarId(), obterProcedimento);

export default router;
