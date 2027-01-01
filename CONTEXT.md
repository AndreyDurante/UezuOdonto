# Contexto do projeto — Consultório Odontológico Uezu

## Objetivo

Site institucional do Consultório Odontológico Uezu, com foco em apresentar a clínica e direcionar pessoas interessadas ao WhatsApp. O agendamento pelo site não fará mais parte do produto.

Este documento é a referência compartilhada para decisões de produto e desenvolvimento. As decisões abaixo substituem requisitos antigos que descreviam uma clínica fictícia e um fluxo de agendamento online.

## Informações reais confirmadas

- **Nome:** Consultório Odontológico Uezu.
- **Atuação:** Implantodontia e Periodontia.
- **Endereços:**
  - Avenida Yervant Kissajikian, 3778, sala 05.
  - Vila Mariana — Rua Vergueiro, 3153, sala 101.
- **Telefone:** (11) 5621-6767.
- **WhatsApp:** (11) 91348-9330.
- **Instagram:** [@consultorio_uezu](https://www.instagram.com/consultorio_uezu/).

O usuário confirmou como verdadeiras as alegações atuais do hero, incluindo as informações de experiência, satisfação e CRO. Não acrescentar outros dados de contato, horários ou alegações sem confirmação.

## Decisões de produto confirmadas

### Site e conteúdo

- Manter a estrutura visual e as fotos atuais.
- No hero, manter o texto e as alegações atuais, alterando o nome da clínica para Consultório Odontológico Uezu.
- Manter a seção atual de vídeos de procedimentos por enquanto.
- Manter o texto atual das avaliações por enquanto; o usuário fornecerá informações para atualizá-las depois.
- As seções de dentistas e procedimentos continuam carregando os registros existentes do banco de dados. O administrador poderá escrever e manter esse conteúdo pelo painel; não apagar registros existentes nem criar conteúdo fictício como fallback.
- Usar as informações reais confirmadas acima em lugar dos dados fictícios de identidade, telefone, endereço e Instagram que ainda existam na interface.

### Conversão pelo WhatsApp

- Remover formulário, seção e fluxo de agendamento do site.
- Usar a mesma ação de WhatsApp nos pontos principais do site, como cabeçalho e hero; não oferecer agendamento por outro canal.
- Os links abrem uma conversa com o número `5511913489330` e a mensagem:
  > Olá! Encontrei o site do Consultório Odontológico Uezu e gostaria de informações.
- A implementação inicial é por link `wa.me`, sem WhatsApp Cloud API nem mensagens automatizadas.

### Painel administrativo e agendamentos

- Manter a autenticação do administrador e o painel para cadastrar, editar e remover dentistas e procedimentos.
- Remover recursos de agendamento do site, do painel e do backend, incluindo rotas, modelos e lógica correspondentes.
- Preservar quaisquer registros antigos de agendamento que já existam no MongoDB; não apagar coleções ou dados.
- A retirada do agendamento e a integração dos links de WhatsApp ainda são trabalho futuro; este arquivo registra o escopo acordado, não uma implementação já concluída.

## Arquitetura atual

- **Frontend:** React 19, Vite, JavaScript e Tailwind CSS.
- **Backend:** Node.js e Express 5.
- **Persistência:** MongoDB com Mongoose.
- **Autenticação administrativa:** JWT em cookie `HttpOnly`.
- Frontend e backend estão no mesmo repositório: `src/` contém a aplicação React; `backend/` contém a API, modelos, regras e testes.
- O site consome a API para listar procedimentos e dentistas; o painel administrativo gerencia esses cadastros.
- O backend atual ainda contém funcionalidades de agendamento, agenda e bloqueios que deverão ser removidas conforme as decisões acima.

## Direção visual

Manter a identidade visual minimalista, clara e responsiva já existente, com prioridade para dispositivos móveis. A interface usa DM Sans, superfícies cinza-claras e azuis suaves, texto escuro, espaçamento amplo e bordas discretas. Preservar o estilo atual ao atualizar conteúdo e CTAs.

## Desenvolvimento e validação

- `npm run dev`: inicia o frontend.
- `npm run server:dev`: inicia a API em modo de desenvolvimento.
- `npm run build`: gera o build do frontend.
- `npm run lint`: executa o ESLint.
- `npm run test:backend`: executa os testes do backend.

Ao implementar o escopo acordado, alinhar também README e documentação técnica que ainda descrevam agendamento como conversão principal. Não versionar credenciais nem editar dados persistidos do MongoDB como parte da remoção do recurso.
