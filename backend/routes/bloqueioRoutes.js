import { Router } from 'express';
import {
  listarBloqueios,
  criarBloqueio,
  removerBloqueio,
} from '../controllers/bloqueioController.js';

const router = Router();

// Estas operações administrativas devem ser protegidas quando a autenticação entrar.
router.get('/', listarBloqueios);
router.post('/', criarBloqueio);
router.delete('/:id', removerBloqueio);

export default router;
