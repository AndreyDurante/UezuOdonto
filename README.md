# Durante Odonto

Sistema web para uma clínica odontológica real, pensado para apoiar a apresentação dos serviços, o relacionamento com pacientes e a organização dos atendimentos. A aplicação reúne um site institucional responsivo, catálogo de procedimentos, apresentação da equipe, formulário de agendamento e uma API para administração da agenda.

O projeto utiliza SDD (Spec-Driven Development, ou desenvolvimento orientado a especificações). As regras de negócio, os fluxos e as decisões do produto são registrados como referência para o desenvolvimento e a validação das funcionalidades.

## Funcionalidades

- Página institucional responsiva da clínica;
- catálogo de procedimentos e informações da equipe;
- solicitação de agendamentos com procedimento, dentista, data e horário;
- cálculo de disponibilidade considerando duração, expediente e bloqueios;
- painel administrativo protegido por autenticação;
- gerenciamento de procedimentos, dentistas, agendamentos e bloqueios de agenda;
- API com validação de entrada, CORS, rate limiting, logs e health checks;
- persistência em MongoDB.

## Tecnologias

- React 19 e Vite;
- Node.js e Express 5;
- MongoDB com Mongoose;
- Tailwind CSS;
- JWT em cookie `HttpOnly` para a área administrativa;
- Node.js Test Runner para os testes do backend.

## Pré-requisitos

- Node.js 20 ou superior;
- npm;
- MongoDB local ou uma instância acessível por uma URI do MongoDB.

## Inicialização

Na raiz do projeto, instale as dependências:

```bash
npm install
```

Crie o arquivo de ambiente do backend a partir do exemplo:

```bash
copy .env.example backend\.env
```

No macOS/Linux, use:

```bash
cp .env.example backend/.env
```

Edite `backend/.env` e configure, no mínimo, `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD_HASH`. O `JWT_SECRET` deve ser uma chave aleatória com pelo menos 32 caracteres.

Para gerar o hash bcrypt da senha do administrador, execute:

```bash
npm run admin:hash
```

Com o MongoDB disponível, inicie a API em um terminal:

```bash
npm run server:dev
```

Em outro terminal, inicie o frontend:

```bash
npm run dev
```

Acesse o site em `http://localhost:5173`. A API estará disponível em `http://localhost:3000`.

Para executar a API sem o modo de observação, use `npm run server`.

## Scripts disponíveis

| Comando | Descrição |
| --- | --- |
| `npm run dev` | inicia o frontend Vite em modo de desenvolvimento |
| `npm run server:dev` | inicia a API com reinicialização automática |
| `npm run server` | inicia a API normalmente |
| `npm run build` | gera o build de produção do frontend |
| `npm run preview` | serve localmente o build do frontend |
| `npm run lint` | verifica o código com ESLint |
| `npm run test:backend` | executa os testes da API |
| `npm run admin:hash` | gera um hash bcrypt para a senha administrativa |

## API

A documentação das rotas, regras de negócio, autenticação e formatos de resposta está em [`docAPI.md`](docAPI.md).

Health checks principais:

```text
GET http://localhost:3000/api/health
GET http://localhost:3000/api/health/ready
```

## Estrutura principal

```text
src/       frontend React e componentes da interface
backend/   API Express, modelos MongoDB, regras e testes
docAPI.md  documentação técnica da API
```

## Segurança

Não versione `backend/.env` nem qualquer credencial real. Use `.env.example` apenas como referência e mantenha os valores de produção em um gerenciador seguro de segredos.
