import { Router } from 'express';
import {
  criarAgendamento,
  consultarHorariosDisponiveis,
} from '../controllers/agendamentoController.js';
import {
  validarConsultaDisponibilidade,
  validarCriacaoAgendamento,
} from '../middlewares/validarEntrada.js';

const router = Router();

router.get('/disponiveis', validarConsultaDisponibilidade, consultarHorariosDisponiveis);
router.post('/', validarCriacaoAgendamento, criarAgendamento);

export default router;
