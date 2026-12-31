import { Router } from 'express';
import {
  listarDentistas,
  obterDentistaAtivo,
} from '../controllers/dentistaController.js';
import { validarId } from '../middlewares/validarEntrada.js';

const router = Router();

router.get('/', listarDentistas);
router.get('/:id', validarId(), obterDentistaAtivo);

export default router;
