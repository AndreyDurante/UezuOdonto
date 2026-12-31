import Agendamento from '../models/Agendamento.js';
import Bloqueio from '../models/Bloqueio.js';
import Dentista from '../models/Dentista.js';
import Procedimento from '../models/Procedimento.js';
import asyncHandler from '../middlewares/asyncHandler.js';
import { transicoesAgendamento } from '../config/transicoesAgendamento.js';

const fusoClinica = 'America/Sao_Paulo';
const diasSemana = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const formatoDataHora = new Intl.DateTimeFormat('en-US', {
  timeZone: fusoClinica,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  weekday: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const formatoDataClinica = new Intl.DateTimeFormat('en-CA', {
  timeZone: fusoClinica,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function erro(statusCode, message) {
  const result = new Error(message);
  result.statusCode = statusCode;
  return result;
}

function horarioLocal(data) {
  const partes = Object.fromEntries(
    formatoDataHora.formatToParts(data).map(({ type, value }) => [type, value]),
  );
  return {
    diaSemana: diasSemana[partes.weekday],
    minuto: Number(partes.hour) * 60 + Number(partes.minute),
  };
}

function dataHoraLocalParaUtc(data, minutoDoDia) {
  const [ano, mes, dia] = data.split('-').map(Number);
  const hora = Math.floor(minutoDoDia / 60);
  const minuto = minutoDoDia % 60;
  const horarioDesejado = Date.UTC(ano, mes - 1, dia, hora, minuto);
  let estimativa = horarioDesejado;

  // Ajusta a estimativa até que a data UTC corresponda à hora civil de São Paulo.
  for (let tentativa = 0; tentativa < 4; tentativa += 1) {
    const partes = Object.fromEntries(
      formatoDataHora.formatToParts(new Date(estimativa)).map(({ type, value }) => [type, value]),
    );
    const horarioRepresentado = Date.UTC(
      Number(partes.year),
      Number(partes.month) - 1,
      Number(partes.day),
      Number(partes.hour),
      Number(partes.minute),
    );
    const diferenca = horarioDesejado - horarioRepresentado;
    estimativa += diferenca;
    if (diferenca === 0) break;
  }

  return new Date(estimativa);
}

function proximoDia(data) {
  const [ano, mes, dia] = data.split('-').map(Number);
  const seguinte = new Date(Date.UTC(ano, mes - 1, dia + 1));
  return seguinte.toISOString().slice(0, 10);
}

function expedienteContem(dentista, inicio, fim) {
  const localInicio = horarioLocal(inicio);
  const localFim = horarioLocal(fim);
  if (localInicio.diaSemana !== localFim.diaSemana) return false;

  return dentista.expediente.some((turno) => {
    if (turno.diaSemana !== localInicio.diaSemana) return false;
    const [horaInicio, minutoInicio] = turno.inicio.split(':').map(Number);
    const [horaFim, minutoFim] = turno.fim.split(':').map(Number);
    const turnoInicio = horaInicio * 60 + minutoInicio;
    const turnoFim = horaFim * 60 + minutoFim;
    return localInicio.minuto >= turnoInicio && localFim.minuto <= turnoFim;
  });
}

function criarSlots(inicio, duracaoMin) {
  const slots = [];
  for (let deslocamento = 0; deslocamento < duracaoMin; deslocamento += 30) {
    slots.push(new Date(inicio.getTime() + deslocamento * 60_000));
  }
  return slots;
}

async function profissionalDisponivel(dentista, inicio, fim) {
  if (!expedienteContem(dentista, inicio, fim)) return false;

  const conflito = await Agendamento.exists({
    dentistaId: dentista._id,
    ocupaAgenda: true,
    inicio: { $lt: fim },
    fim: { $gt: inicio },
  });
  if (conflito) return false;

  const bloqueio = await Bloqueio.exists({
    dentistaId: dentista._id,
    inicio: { $lt: fim },
    fim: { $gt: inicio },
  });
  return !bloqueio;
}

export const consultarHorariosDisponiveis = asyncHandler(async (req, res) => {
  const { data, procedimentoId, dentistaId } = req.query;
  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw erro(400, 'Informe a data no formato YYYY-MM-DD.');
  }

  const [ano, mes, dia] = data.split('-').map(Number);
  const dataValidada = new Date(Date.UTC(ano, mes - 1, dia));
  if (
    dataValidada.getUTCFullYear() !== ano ||
    dataValidada.getUTCMonth() !== mes - 1 ||
    dataValidada.getUTCDate() !== dia
  ) {
    throw erro(400, 'A data informada não é válida.');
  }
  const hojePartes = Object.fromEntries(
    formatoDataClinica.formatToParts(new Date()).map(({ type, value }) => [type, value]),
  );
  const hojeNaClinica = `${hojePartes.year}-${hojePartes.month}-${hojePartes.day}`;
  if (data <= hojeNaClinica) throw erro(400, 'Escolha uma data futura.');
  if (!procedimentoId) throw erro(400, 'Informe o procedimento para calcular os horários.');

  const procedimento = await Procedimento.findOne({ _id: procedimentoId, ativo: true });
  if (!procedimento) throw erro(404, 'Procedimento não encontrado ou inativo.');

  const filtroDentistas = { ativo: true };
  if (dentistaId) filtroDentistas._id = dentistaId;
  const dentistas = await Dentista.find(filtroDentistas).sort({ nome: 1 });
  if (dentistaId && dentistas.length === 0) {
    throw erro(404, 'Dentista não encontrado ou inativo.');
  }
  if (dentistas.length === 0) {
    res.status(200).json({ data, procedimentoId, duracaoMin: procedimento.duracaoMin, horarios: [] });
    return;
  }

  const diaSemana = dataValidada.getUTCDay();
  if (diaSemana === 0) {
    res.status(200).json({ data, procedimentoId: procedimento._id, duracaoMin: procedimento.duracaoMin, horarios: [] });
    return;
  }
  const inicioDoDia = dataHoraLocalParaUtc(data, 0);
  const fimDoDia = dataHoraLocalParaUtc(proximoDia(data), 0);
  const idsDentistas = dentistas.map((dentista) => dentista._id);
  const [agendamentos, bloqueios] = await Promise.all([
    Agendamento.find({
      dentistaId: { $in: idsDentistas },
      ocupaAgenda: true,
      inicio: { $lt: fimDoDia },
      fim: { $gt: inicioDoDia },
    }).select('dentistaId inicio fim'),
    Bloqueio.find({
      dentistaId: { $in: idsDentistas },
      inicio: { $lt: fimDoDia },
      fim: { $gt: inicioDoDia },
    }).select('dentistaId inicio fim'),
  ]);

  const horariosPorInicio = new Map();
  const itensOcupados = [...agendamentos, ...bloqueios];
  const agora = new Date();

  for (const dentista of dentistas) {
    for (const turno of dentista.expediente) {
      if (turno.diaSemana !== diaSemana) continue;
      const [horaInicio, minutoInicio] = turno.inicio.split(':').map(Number);
      const [horaFim, minutoFim] = turno.fim.split(':').map(Number);
      const inicioTurnoMin = Math.max(8 * 60, horaInicio * 60 + minutoInicio);
      const fimTurnoMin = Math.min(18 * 60, horaFim * 60 + minutoFim);
      if (fimTurnoMin <= inicioTurnoMin) continue;
      const primeiroInicio = Math.ceil(inicioTurnoMin / 30) * 30;

      for (
        let minutoInicioSlot = primeiroInicio;
        minutoInicioSlot + procedimento.duracaoMin <= fimTurnoMin;
        minutoInicioSlot += 30
      ) {
        const inicio = dataHoraLocalParaUtc(data, minutoInicioSlot);
        const fim = new Date(inicio.getTime() + procedimento.duracaoMin * 60_000);
        if (inicio <= agora) continue;

        const temConflito = itensOcupados.some(
          (item) =>
            item.dentistaId.equals(dentista._id) &&
            item.inicio < fim &&
            item.fim > inicio,
        );
        if (temConflito) continue;

        const chave = inicio.toISOString();
        if (!horariosPorInicio.has(chave)) {
          horariosPorInicio.set(chave, {
            inicio: chave,
            fim: fim.toISOString(),
            dentistas: [],
          });
        }
        const dentistasDisponiveis = horariosPorInicio.get(chave).dentistas;
        if (!dentistasDisponiveis.some((item) => item.id.equals(dentista._id))) {
          dentistasDisponiveis.push({
            id: dentista._id,
            nome: dentista.nome,
            cro: dentista.cro,
          });
        }
      }
    }
  }

  const horarios = [...horariosPorInicio.values()].sort(
    (a, b) => new Date(a.inicio) - new Date(b.inicio),
  );
  res.status(200).json({
    data,
    procedimentoId: procedimento._id,
    duracaoMin: procedimento.duracaoMin,
    horarios,
  });
});

export const listarAgendamentos = asyncHandler(async (req, res) => {
  const filtro = {};
  if (req.query.status) filtro.status = req.query.status;
  if (req.query.dentistaId) filtro.dentistaId = req.query.dentistaId;
  if (req.query.de || req.query.ate) {
    filtro.inicio = {};
    if (req.query.de) filtro.inicio.$gte = new Date(req.query.de);
    if (req.query.ate) filtro.inicio.$lte = new Date(req.query.ate);
  }

  const agendamentos = await Agendamento.find(filtro)
    .populate('dentistaId', 'nome cro')
    .populate('procedimentoId', 'nome duracaoMin')
    .sort({ inicio: 1 });
  res.status(200).json(agendamentos);
});

export const obterAgendamento = asyncHandler(async (req, res) => {
  const agendamento = await Agendamento.findById(req.params.id)
    .populate('dentistaId', 'nome cro')
    .populate('procedimentoId', 'nome duracaoMin');
  if (!agendamento) throw erro(404, 'Agendamento não encontrado.');
  res.status(200).json(agendamento);
});

export const criarAgendamento = asyncHandler(async (req, res) => {
  const {
    dentistaId,
    procedimentoId,
    paciente,
    inicio: inicioInformado,
    observacoes = '',
    consentimento,
  } = req.body;

  if (consentimento !== true) {
    throw erro(400, 'É necessário aceitar a política de privacidade e as mensagens pelo WhatsApp.');
  }

  const inicio = new Date(inicioInformado);
  if (!inicioInformado || Number.isNaN(inicio.getTime())) {
    throw erro(400, 'Informe uma data e horário de início válidos.');
  }
  if (inicio <= new Date()) throw erro(400, 'O agendamento deve ser para uma data futura.');
  if (
    horarioLocal(inicio).minuto % 30 !== 0 ||
    inicio.getUTCSeconds() !== 0 ||
    inicio.getUTCMilliseconds() !== 0
  ) {
    throw erro(400, 'Os horários de início devem seguir intervalos de 30 minutos.');
  }

  const procedimento = await Procedimento.findOne({ _id: procedimentoId, ativo: true });
  if (!procedimento) throw erro(404, 'Procedimento não encontrado ou inativo.');

  const fim = new Date(inicio.getTime() + procedimento.duracaoMin * 60_000);
  const candidatos = dentistaId
    ? [await Dentista.findOne({ _id: dentistaId, ativo: true })]
    : await Dentista.find({ ativo: true }).sort({ nome: 1 });

  if (candidatos.length === 0 || candidatos[0] === null) {
    throw erro(404, 'Dentista não encontrado ou inativo.');
  }

  for (const dentista of candidatos) {
    if (!(await profissionalDisponivel(dentista, inicio, fim))) continue;

    try {
      const agendamento = await Agendamento.create({
        dentistaId: dentista._id,
        procedimentoId: procedimento._id,
        duracaoMin: procedimento.duracaoMin,
        paciente,
        inicio,
        fim,
        slots: criarSlots(inicio, procedimento.duracaoMin),
        status: 'pendente',
        observacoes,
        consentimentoEm: new Date(),
      });
      res.status(201).json(agendamento);
      return;
    } catch (error) {
      if (error.code !== 11000) throw error;
      // Outra solicitação ocupou o mesmo bloco entre a consulta e a gravação.
      if (dentistaId) throw erro(409, 'Esse horário acabou de ficar indisponível. Escolha outro.');
    }
  }

  throw erro(409, 'Não há dentista disponível nesse horário. Escolha outro horário.');
});

export const atualizarStatusAgendamento = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const atual = await Agendamento.findById(req.params.id);
  if (!atual) throw erro(404, 'Agendamento não encontrado.');

  // Repetir o status atual é idempotente e não altera o agendamento.
  if (atual.status === status) {
    res.status(200).json(atual);
    return;
  }

  if (!transicoesAgendamento[atual.status]?.includes(status)) {
    throw erro(409, `Não é permitido mudar o status de ${atual.status} para ${status}.`);
  }

  // O status anterior no filtro evita sobrescrever uma atualização concorrente.
  const atualizado = await Agendamento.findOneAndUpdate(
    { _id: atual._id, status: atual.status },
    { $set: { status } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!atualizado) {
    throw erro(409, 'O agendamento foi alterado por outra operação. Atualize e tente novamente.');
  }

  res.status(200).json(atualizado);
});

export const reatribuirDentistaAgendamento = asyncHandler(async (req, res) => {
  const atual = await Agendamento.findById(req.params.id);
  if (!atual) throw erro(404, 'Agendamento não encontrado.');
  if (atual.status !== 'pendente') throw erro(409, 'Somente agendamentos pendentes podem trocar de dentista.');

  const dentista = await Dentista.findOne({ _id: req.body.dentistaId, ativo: true });
  if (!dentista) throw erro(404, 'Dentista não encontrado ou inativo.');

  if (!expedienteContem(dentista, atual.inicio, atual.fim)) {
    throw erro(409, 'O horário completo do agendamento está fora do expediente desse dentista.');
  }

  const bloqueio = await Bloqueio.exists({
    dentistaId: dentista._id,
    inicio: { $lt: atual.fim },
    fim: { $gt: atual.inicio },
  });
  if (bloqueio) throw erro(409, 'Esse horário está bloqueado para o dentista selecionado.');

  if (atual.dentistaId.toString() === req.body.dentistaId) {
    res.status(200).json(atual);
    return;
  }

  const conflito = await Agendamento.exists({
    _id: { $ne: atual._id },
    dentistaId: dentista._id,
    ocupaAgenda: true,
    inicio: { $lt: atual.fim },
    fim: { $gt: atual.inicio },
  });
  if (conflito) throw erro(409, 'Esse dentista já possui um agendamento nesse intervalo.');

  try {
    const atualizado = await Agendamento.findOneAndUpdate(
      { _id: atual._id, status: 'pendente', dentistaId: atual.dentistaId },
      { $set: { dentistaId: dentista._id } },
      { returnDocument: 'after', runValidators: true },
    );
    if (!atualizado) throw erro(409, 'O agendamento foi alterado por outra operação. Atualize e tente novamente.');
    res.status(200).json(atualizado);
  } catch (error) {
    if (error.code === 11000) throw erro(409, 'Esse dentista acabou de receber outro agendamento nesse intervalo. Atualize e tente novamente.');
    throw error;
  }
});
