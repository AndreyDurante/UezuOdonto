export default function errorHandler(error, req, res, _next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Erro interno do servidor.';

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'O corpo da requisição contém JSON inválido.';
  } else if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'O corpo da requisição excede o tamanho permitido.';
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors)
      .map((validationError) => validationError.message)
      .join(' ');
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Identificador ou valor inválido.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'Já existe um registro com esses dados.';
  }

  if (statusCode >= 500) {
    req.log?.error(
      { errorName: error.name, errorCode: error.code, requestId: req.id },
      'Falha interna ao processar a requisição.',
    );
  } else {
    req.log?.warn({ statusCode, requestId: req.id }, 'Requisição rejeitada.');
  }

  res.status(statusCode).json({
    message: statusCode === 500 ? 'Erro interno do servidor.' : message,
  });
}
