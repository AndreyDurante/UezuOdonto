import { statusAgendamento } from '../config/transicoesAgendamento.js';

const idMongoRegex = /^[a-f\d]{24}$/i;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const telefoneRegex = /^[+\d().\s-]+$/;
const dataIsoComFusoRegex =
  /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?(?:Z|[+-](?:(?:0\d|1[0-3]):[0-5]\d|14:00))$/i;

function erroValidacao(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function objetoSimples(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

function isoDataComFusoValida(valor) {
  if (typeof valor !== 'string' || !dataIsoComFusoRegex.test(valor) || Number.isNaN(Date.parse(valor))) {
    return false;
  }
  const [ano, mes, dia] = valor.slice(0, 10).split('-').map(Number);
  const calendario = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    calendario.getUTCFullYear() === ano &&
    calendario.getUTCMonth() === mes - 1 &&
    calendario.getUTCDate() === dia
  );
}

function camposPermitidos(objeto, permitidos, contexto) {
  const desconhecidos = Object.keys(objeto).filter((campo) => !permitidos.includes(campo));
  if (desconhecidos.length > 0) {
    throw erroValidacao(`Campo(s) não permitido(s) em ${contexto}: ${desconhecidos.join(', ')}.`);
  }
}

export function validarId(parametro = 'id') {
  return function validarParametroId(req, _res, next) {
    if (!idMongoRegex.test(req.params[parametro] ?? '')) {
      return next(erroValidacao(`O parâmetro ${parametro} deve ser um ObjectId válido.`));
    }
    return next();
  };
}

export function validarConsultaDisponibilidade(req, _res, next) {
  try {
    camposPermitidos(req.query, ['data', 'procedimentoId', 'dentistaId'], 'query');

    const { data, procedimentoId, dentistaId } = req.query;
    if (typeof data !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      throw erroValidacao('Informe data no formato YYYY-MM-DD.');
    }

    const [ano, mes, dia] = data.split('-').map(Number);
    const dataCalendario = new Date(Date.UTC(ano, mes - 1, dia));
    if (
      dataCalendario.getUTCFullYear() !== ano ||
      dataCalendario.getUTCMonth() !== mes - 1 ||
      dataCalendario.getUTCDate() !== dia
    ) {
      throw erroValidacao('A data informada não é válida.');
    }
    if (typeof procedimentoId !== 'string' || !idMongoRegex.test(procedimentoId)) {
      throw erroValidacao('Informe um procedimentoId válido.');
    }
    if (dentistaId !== undefined && (typeof dentistaId !== 'string' || !idMongoRegex.test(dentistaId))) {
      throw erroValidacao('O dentistaId deve ser um ObjectId válido.');
    }

    return next();
  } catch (error) {
    return next(error);
  }
}

export function validarCriacaoAgendamento(req, _res, next) {
  try {
    if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
    camposPermitidos(
      req.body,
      ['dentistaId', 'procedimentoId', 'paciente', 'inicio', 'observacoes', 'consentimento'],
      'agendamento',
    );

    const {
      dentistaId,
      procedimentoId,
      paciente,
      inicio,
      observacoes = '',
      consentimento,
    } = req.body;

    if (typeof procedimentoId !== 'string' || !idMongoRegex.test(procedimentoId)) {
      throw erroValidacao('Informe um procedimentoId válido.');
    }
    if (dentistaId !== undefined && (typeof dentistaId !== 'string' || !idMongoRegex.test(dentistaId))) {
      throw erroValidacao('O dentistaId deve ser um ObjectId válido.');
    }
    if (!objetoSimples(paciente)) throw erroValidacao('Informe os dados do paciente em paciente.');
    camposPermitidos(paciente, ['nome', 'telefone', 'email'], 'paciente');

    if (typeof paciente.nome !== 'string' || paciente.nome.trim().length < 2 || paciente.nome.trim().length > 120) {
      throw erroValidacao('O nome do paciente deve ter entre 2 e 120 caracteres.');
    }
    if (typeof paciente.telefone !== 'string' || !telefoneRegex.test(paciente.telefone.trim())) {
      throw erroValidacao('Informe um telefone válido.');
    }
    const quantidadeDigitos = paciente.telefone.replace(/\D/g, '').length;
    if (quantidadeDigitos < 8 || quantidadeDigitos > 15) {
      throw erroValidacao('O telefone deve conter entre 8 e 15 dígitos.');
    }
    if (
      paciente.email !== undefined &&
      (
        typeof paciente.email !== 'string' ||
        paciente.email.length > 254 ||
        (paciente.email.trim() !== '' && !emailRegex.test(paciente.email.trim()))
      )
    ) {
      throw erroValidacao('Informe um e-mail válido ou deixe o campo vazio.');
    }
    const dataInicio = typeof inicio === 'string' ? inicio.slice(0, 10) : '';
    const [anoInicio, mesInicio, diaInicio] = dataInicio.split('-').map(Number);
    const calendarioInicio = new Date(Date.UTC(anoInicio, mesInicio - 1, diaInicio));
    const dataInicioValida =
      calendarioInicio.getUTCFullYear() === anoInicio &&
      calendarioInicio.getUTCMonth() === mesInicio - 1 &&
      calendarioInicio.getUTCDate() === diaInicio;
    if (
      typeof inicio !== 'string' ||
      !dataIsoComFusoRegex.test(inicio) ||
      !dataInicioValida ||
      Number.isNaN(Date.parse(inicio))
    ) {
      throw erroValidacao('Informe inicio como data ISO com fuso horário, por exemplo 2027-01-12T11:00:00-03:00.');
    }
    if (typeof observacoes !== 'string' || observacoes.length > 1000) {
      throw erroValidacao('As observações devem ser um texto de até 1000 caracteres.');
    }
    if (consentimento !== true) {
      throw erroValidacao('O consentimento deve ser aceito para solicitar o agendamento.');
    }

    req.body = {
      ...req.body,
      paciente: {
        nome: paciente.nome.trim(),
        telefone: paciente.telefone.trim(),
        ...(paciente.email?.trim() ? { email: paciente.email.trim().toLowerCase() } : {}),
      },
      observacoes: observacoes.trim(),
    };

    return next();
  } catch (error) {
    return next(error);
  }
}

export function validarAtualizacaoStatusAgendamento(req, _res, next) {
  try {
    if (!objetoSimples(req.body)) {
      throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
    }
    camposPermitidos(req.body, ['status'], 'atualização de status');
    if (!statusAgendamento.includes(req.body.status)) {
      throw erroValidacao('Informe um status de agendamento válido.');
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validarReatribuicaoDentistaAgendamento(req, _res, next) {
  try {
    if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
    camposPermitidos(req.body, ['dentistaId'], 'reatribuição de dentista');
    if (typeof req.body.dentistaId !== 'string' || !idMongoRegex.test(req.body.dentistaId)) {
      throw erroValidacao('Informe um dentistaId válido.');
    }
    return next();
  } catch (error) {
    return next(error);
  }
}

function validarCamposDeTexto(valor, campo, minimo, maximo) {
  if (typeof valor !== 'string' || valor.trim().length < minimo || valor.trim().length > maximo) {
    throw erroValidacao(`${campo} deve ter entre ${minimo} e ${maximo} caracteres.`);
  }
}

export function validarProcedimento(parcial = false) {
  return function validarCorpoProcedimento(req, _res, next) {
    try {
      if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
      camposPermitidos(req.body, ['nome', 'descricao', 'duracaoMin', 'ativo'], 'procedimento');
      if (!parcial && ['nome', 'descricao', 'duracaoMin'].some((campo) => req.body[campo] === undefined)) {
        throw erroValidacao('Nome, descrição e duração são obrigatórios.');
      }
      if (Object.keys(req.body).length === 0) throw erroValidacao('Informe ao menos um campo para atualizar.');
      if (req.body.nome !== undefined) validarCamposDeTexto(req.body.nome, 'Nome', 2, 120);
      if (req.body.descricao !== undefined) validarCamposDeTexto(req.body.descricao, 'Descrição', 1, 2000);
      if (
        req.body.duracaoMin !== undefined &&
        (!Number.isInteger(req.body.duracaoMin) || req.body.duracaoMin < 1 || req.body.duracaoMin > 480)
      ) {
        throw erroValidacao('A duração deve ser um inteiro entre 1 e 480 minutos.');
      }
      if (req.body.ativo !== undefined && typeof req.body.ativo !== 'boolean') {
        throw erroValidacao('ativo deve ser booleano.');
      }
      for (const campo of ['nome', 'descricao']) {
        if (req.body[campo] !== undefined) req.body[campo] = req.body[campo].trim();
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

function validarHorario(horario) {
  return typeof horario === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(horario);
}

export function validarDentista(parcial = false) {
  return function validarCorpoDentista(req, _res, next) {
    try {
      if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
      camposPermitidos(
        req.body,
        ['nome', 'cro', 'descricao', 'especialidades', 'expediente', 'ativo'],
        'dentista',
      );
      if (!parcial && ['nome', 'cro', 'descricao'].some((campo) => req.body[campo] === undefined)) {
        throw erroValidacao('Nome, CRO e descrição são obrigatórios.');
      }
      if (Object.keys(req.body).length === 0) throw erroValidacao('Informe ao menos um campo para atualizar.');
      if (req.body.nome !== undefined) validarCamposDeTexto(req.body.nome, 'Nome', 2, 120);
      if (req.body.cro !== undefined) validarCamposDeTexto(req.body.cro, 'CRO', 3, 40);
      if (req.body.descricao !== undefined) validarCamposDeTexto(req.body.descricao, 'Descrição', 1, 2000);
      if (
        req.body.especialidades !== undefined &&
        (!Array.isArray(req.body.especialidades) || req.body.especialidades.length > 20)
      ) {
        throw erroValidacao('especialidades deve ser uma lista com no máximo 20 itens.');
      }
      if (req.body.especialidades) {
        req.body.especialidades.forEach((item) => validarCamposDeTexto(item, 'Especialidade', 2, 80));
        req.body.especialidades = req.body.especialidades.map((item) => item.trim());
      }
      if (
        req.body.expediente !== undefined &&
        (!Array.isArray(req.body.expediente) || req.body.expediente.length > 14)
      ) {
        throw erroValidacao('expediente deve ser uma lista com no máximo 14 turnos.');
      }
      if (req.body.expediente) {
        req.body.expediente.forEach((turno) => {
          if (!objetoSimples(turno)) throw erroValidacao('Cada turno do expediente deve ser um objeto.');
          camposPermitidos(turno, ['diaSemana', 'inicio', 'fim'], 'turno do expediente');
          if (!Number.isInteger(turno.diaSemana) || turno.diaSemana < 0 || turno.diaSemana > 6) {
            throw erroValidacao('diaSemana deve ser um inteiro entre 0 e 6.');
          }
          if (!validarHorario(turno.inicio) || !validarHorario(turno.fim) || turno.fim <= turno.inicio) {
            throw erroValidacao('O turno deve ter horários válidos e fim posterior ao início.');
          }
        });
      }
      if (req.body.ativo !== undefined && typeof req.body.ativo !== 'boolean') {
        throw erroValidacao('ativo deve ser booleano.');
      }
      for (const campo of ['nome', 'cro', 'descricao']) {
        if (req.body[campo] !== undefined) req.body[campo] = req.body[campo].trim();
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function validarCriacaoBloqueio(req, _res, next) {
  try {
    if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
    camposPermitidos(req.body, ['dentistaId', 'inicio', 'fim', 'motivo'], 'bloqueio');
    if (!idMongoRegex.test(req.body.dentistaId ?? '')) throw erroValidacao('Informe um dentistaId válido.');
    for (const campo of ['inicio', 'fim']) {
      if (
        typeof req.body[campo] !== 'string' ||
        !isoDataComFusoValida(req.body[campo])
      ) {
        throw erroValidacao(`${campo} deve ser uma data ISO com fuso horário.`);
      }
    }
    if (new Date(req.body.fim) <= new Date(req.body.inicio)) {
      throw erroValidacao('fim deve ser posterior a inicio.');
    }
    validarCamposDeTexto(req.body.motivo, 'Motivo', 2, 200);
    req.body.motivo = req.body.motivo.trim();
    return next();
  } catch (error) {
    return next(error);
  }
}

export function validarConsultaAdminAgendamentos(req, _res, next) {
  try {
    camposPermitidos(req.query, ['status', 'dentistaId', 'de', 'ate'], 'query');
    if (req.query.status !== undefined && !statusAgendamento.includes(req.query.status)) {
      throw erroValidacao('Status de agendamento inválido.');
    }
    if (
      req.query.dentistaId !== undefined &&
      (typeof req.query.dentistaId !== 'string' || !idMongoRegex.test(req.query.dentistaId))
    ) {
      throw erroValidacao('O dentistaId deve ser um ObjectId válido.');
    }
    for (const campo of ['de', 'ate']) {
      if (
        req.query[campo] !== undefined &&
        !isoDataComFusoValida(req.query[campo])
      ) {
        throw erroValidacao(`${campo} deve ser uma data ISO com fuso horário.`);
      }
    }
    if (req.query.de && req.query.ate && new Date(req.query.ate) < new Date(req.query.de)) {
      throw erroValidacao('ate deve ser igual ou posterior a de.');
    }
    return next();
  } catch (error) {
    return next(error);
  }
}
