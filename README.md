Consultório Odontológico Uezu

Acesse: https://uezu-odonto.vercel.app/

Site institucional de um consultório de Implantodontia e Periodontia, com painel administrativo para manter a equipe e os procedimentos.

Objetivos
Apresentar o consultório, os serviços e a equipe.
Levar o visitante a conversar pelo WhatsApp.
Permitir que o consultório atualize dentistas e procedimentos sem mexer no código.
Área administrativa (/admin)

Área restrita para o consultório manter o conteúdo do site sem mexer no código: cadastrar, editar e remover dentistas e procedimentos.

Autenticação: o acesso é feito com e-mail e senha de um único administrador. A senha é guardada apenas como hash bcrypt. Após o login, a API cria um token JWT válido por 8 horas, enviado em cookie HttpOnly e SameSite=Strict (e Secure em produção). As demais rotas administrativas exigem esse cookie, e o login aceita até 5 tentativas a cada 5 minutos.

Tecnologias
Camada	Ferramentas
Front-end	React 19, Vite, Tailwind CSS, React Router
Back-end	Node.js, Express 5
Banco de dados	MongoDB, Mongoose
Segurança	JWT, bcrypt, Helmet, CORS, rate limiting
Logs, testes e deploy	Pino, Node.js Test Runner, Vercel
Decisões
WhatsApp no lugar de agendamento online: o projeto nasceu de uma base com agenda própria. Ela foi removida para o contato acontecer no canal direto do consultório, com menos partes para manter.
Link wa.me, sem API do WhatsApp: resolve o contato sem integração nem mensagens automáticas.
Sessão em cookie HttpOnly: o token do administrador não fica acessível ao JavaScript da página.
Registros antigos preservados: remover a funcionalidade não apaga dados que já estavam no banco.
Um repositório só: front-end em src/, API em backend/ e entrada serverless em api/.
Como executar

Requisitos: Node.js 20+ (confira a versão exigida pelo Vite), npm e MongoDB.

bash
npm install
cp .env.example backend/.env   # no Windows: copy .env.example backend\.env
npm run admin:hash             # gera o hash da senha do administrador

Em backend/.env, configure MONGODB_URI, JWT_SECRET (32+ caracteres), ADMIN_EMAIL e ADMIN_PASSWORD_HASH. Depois, em dois terminais:

bash
npm run server:dev   # API em http://localhost:3000
npm run dev          # site em http://localhost:5173

Outros comandos: npm run build, npm run lint e npm run test:backend.

API
Rota	Acesso
GET /api/procedimentos, GET /api/dentistas	público
/admin/login	público
/admin/procedimentos, /admin/dentistas	administrador
GET /api/health, GET /api/health/ready	monitoramento
