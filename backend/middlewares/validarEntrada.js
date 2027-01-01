
const idMongoRegex = /^[a-f\d]{24}$/i;

function erroValidacao(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function objetoSimples(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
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

function validarCamposDeTexto(valor, campo, minimo, maximo) {
  if (typeof valor !== 'string' || valor.trim().length < minimo || valor.trim().length > maximo) {
    throw erroValidacao(`${campo} deve ter entre ${minimo} e ${maximo} caracteres.`);
  }
}

export function validarProcedimento(parcial = false) {
  return function validarCorpoProcedimento(req, _res, next) {
    try {
      if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
      camposPermitidos(req.body, ['nome', 'descricao', 'ativo'], 'procedimento');
      if (!parcial && ['nome', 'descricao'].some((campo) => req.body[campo] === undefined)) {
        throw erroValidacao('Nome, descrição e duração são obrigatórios.');
      }
      if (Object.keys(req.body).length === 0) throw erroValidacao('Informe ao menos um campo para atualizar.');
      if (req.body.nome !== undefined) validarCamposDeTexto(req.body.nome, 'Nome', 2, 120);
      if (req.body.descricao !== undefined) validarCamposDeTexto(req.body.descricao, 'Descrição', 1, 2000);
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

export function validarDentista(parcial = false) {
  return function validarCorpoDentista(req, _res, next) {
    try {
      if (!objetoSimples(req.body)) throw erroValidacao('O corpo da requisição deve ser um objeto JSON.');
      camposPermitidos(
        req.body,
        ['nome', 'cro', 'descricao', 'especialidades', 'ativo'],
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

