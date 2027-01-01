# Consultório Odontológico Uezu

Site institucional do Consultório Odontológico Uezu, com apresentação dos serviços e da equipe, catálogo de procedimentos e contato direto pelo WhatsApp. O painel administrativo mantém o cadastro de dentistas e procedimentos.

## Funcionalidades

- Site institucional responsivo do Consultório Odontológico Uezu;
- apresentação de Implantodontia, Periodontia, equipe e procedimentos;
- chamada click-to-chat para conversa pelo WhatsApp `5511913489330`;
- autenticação administrativa com gerenciamento de dentistas e procedimentos;
- API com validação, CORS, rate limiting, logs e health checks;
- persistência em MongoDB.

O site direciona interessados ao WhatsApp. Não há formulário nem API para marcar consultas.

## Tecnologias

- React 19 e Vite;
- Node.js e Express 5;
- MongoDB com Mongoose;
- Tailwind CSS;
- JWT em cookie `HttpOnly` para a área administrativa;
- Node.js Test Runner para testes do backend.

## Pré-requisitos

- Node.js 20 ou superior;
- npm;
- MongoDB local ou uma instância acessível por URI.

## Inicialização

Instale as dependências na raiz do projeto:

```bash
npm install
```

Crie `backend/.env` a partir de `.env.example` e configure `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD_HASH`. O segredo JWT deve ter pelo menos 32 caracteres. Gere o hash bcrypt do administrador com `npm run admin:hash`.

Inicie a API e o frontend em terminais separados com `npm run server:dev` e `npm run dev`. O site fica em `http://localhost:5173` e a API em `http://localhost:3000`.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | inicia o frontend |
| `npm run server:dev` | inicia a API com reinicialização automática |
| `npm run server` | inicia a API |
| `npm run build` | gera o build do frontend |
| `npm run lint` | verifica o código |
| `npm run test:backend` | executa os testes do backend |
| `npm run admin:hash` | gera hash bcrypt da senha administrativa |

## API

As rotas disponíveis estão descritas em [docAPI.md](docAPI.md). Os health checks são `GET /api/health` e `GET /api/health/ready`.

## Segurança

Não versione credenciais reais. Mantenha segredos de produção em um gerenciador seguro.
