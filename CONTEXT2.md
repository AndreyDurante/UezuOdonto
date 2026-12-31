# Contexto do projeto — Clínica dentária

## Objetivo

Criar um site para uma clínica dentária. Este é um projeto experimental para praticar um fluxo de desenvolvimento usando o Orca e mais de uma IA em um mesmo workspace.

## Propósito do site

O site deverá:

- apresentar a clínica;
- mostrar os procedimentos realizados pela clínica;
- oferecer uma forma de agendar serviços.

O objetivo combina três frentes: atrair novos pacientes, facilitar o agendamento para pacientes atuais e fortalecer a marca da clínica.

## Público inicial

Adultos que procuram um serviço odontológico mais especializado.

## Natureza da clínica

Clínica fictícia, criada para este projeto experimental.

## Posicionamento

Grupo de dentistas com anos de experiência, oferecendo diferentes serviços odontológicos. A clínica não terá uma especialidade única como foco principal.

## Conversão principal

O agendamento online pelo próprio site será a principal conversão. O agendamento pelo WhatsApp será a segunda opção.

O nome provisório do projeto continuará sendo “clínica dentária”.

## Escopo conhecido

### Apresentação da clínica

Área institucional para comunicar a identidade, os diferenciais e as informações relevantes da clínica.

Essa apresentação ficará na primeira seção da página inicial, sem uma página “Sobre a clínica” separada.

### Localização

A clínica fictícia ficará na Avenida Paulista, 2001, São Paulo.

### Direção visual

Estilo minimalista.

### Estrutura inicial de páginas e seções

- Página inicial, com a apresentação da clínica na primeira seção;
- Equipe;
- Procedimentos;
- Depoimentos;
- Contato;
- Agendamento.

### Procedimentos

Área para listar e explicar os procedimentos oferecidos, com conteúdo ainda a definir.

### Agendamento

Fluxo para que uma pessoa interessada solicite um atendimento escolhendo procedimento, data e horário. A escolha do dentista será opcional.

As solicitações não serão confirmadas automaticamente: ficarão pendentes de aprovação pela clínica em uma página exclusiva para administradores.

O administrador poderá aprovar ou recusar solicitações, criar e editar serviços, gerenciar horários disponíveis e bloquear horários.

O formulário solicitará nome, telefone (obrigatório), e-mail (opcional), serviço, data, horário e observações opcionais.

O paciente deverá receber atualizações do agendamento pelo WhatsApp.

O catálogo inicial de procedimentos será genérico até que os serviços reais sejam definidos.

## Decisões pendentes

- nome e identidade da clínica;
- público-alvo e perfil dos pacientes;
- cidade, endereço e formas de contato;
- procedimentos que serão exibidos;
- se o agendamento será uma solicitação de contato ou uma reserva com disponibilidade real;
- dados solicitados no agendamento;
- confirmação, cancelamento e reagendamento;
- regras de acesso e autenticação da área administrativa;
- disponibilidade de datas e horários;
- necessidade de painel administrativo;
- tecnologia e arquitetura;
- conteúdo, imagens e identidade visual;
- requisitos de acessibilidade, privacidade e proteção de dados;
- estratégia de publicação e hospedagem.

## Forma de trabalho

Este arquivo é o ponto de partida compartilhado entre as IAs que trabalharem no workspace. Decisões importantes devem ser registradas aqui ou em documentos relacionados, para que o contexto não dependa apenas do histórico de uma conversa.

## Confirmações recentes

- A página inicial terá um botão de destaque “Agendar consulta” logo na primeira seção.
- A seção de procedimentos terá fotos e vídeos de procedimentos já realizados.
- As mídias de procedimentos serão demonstrativas, acompanhadas por descrição e resultados em texto, com link para o Instagram da clínica.
- A seção de equipe usará um carrossel com a descrição de cada profissional.
- O horário comercial será de segunda a sábado, das 8h às 18h.
- A seção de depoimentos usará avaliações fictícias inicialmente.
- O Instagram será acessado por um link externo.
- A duração do atendimento será variável e informada em cada procedimento.
- A área administrativa terá um único administrador.
- O paciente será identificado pelo número informado no formulário para acompanhar o agendamento pelo WhatsApp.
- O sistema calculará a duração de cada procedimento, exibirá horários disponíveis e impedirá conflitos de agenda.
- Os status do agendamento serão: pendente, aprovado, recusado, cancelado e concluído.
- Cancelamentos e reagendamentos serão solicitados somente pelo WhatsApp.
- Mudanças de status deverão disparar mensagens automáticas pelo WhatsApp.
- O administrador terá login por e-mail e senha.
- A integração com o WhatsApp deverá ser real.
- Todos os dentistas compartilham o mesmo horário comercial, mas possuem agendas e espaços próprios; um agendamento não bloqueia os demais profissionais no mesmo horário.
- Quando o paciente não escolher um dentista, o sistema atribuirá automaticamente um profissional disponível.
- O administrador poderá configurar a disponibilidade individual, folgas e bloqueios de cada dentista.
- A Meta WhatsApp Cloud API será o provedor considerado inicialmente para a integração.
- O site será responsivo, com prioridade para celulares.
- Haverá SEO local para buscas relacionadas a clínica dentária na Avenida Paulista.
- O calendário administrativo permitirá filtrar a agenda por dentista.
- O administrador poderá trocar o dentista atribuído automaticamente antes de aprovar o agendamento.
- O painel administrativo abrirá em um calendário geral e terá uma aba separada para agendamentos pendentes.
- O formulário terá aceite da política de privacidade e autorização para receber mensagens pelo WhatsApp.
- O administrador poderá cadastrar e editar dentistas, incluindo nome, foto, descrição e especialidades.
- O agendamento aceitará apenas datas futuras dentro do horário comercial, respeitando folgas e bloqueios.
- A seção de contato terá inicialmente apenas telefone e e-mail fictícios.
- O telefone exibido no contato será o mesmo usado na integração com o WhatsApp.
- Os procedimentos não exibirão preços.
- O administrador poderá cadastrar, editar e remover procedimentos pelo painel.
- A primeira mensagem do WhatsApp informará que a solicitação está aguardando aprovação.
- O acompanhamento do agendamento será feito somente pelo WhatsApp.
- O site orientará o paciente a solicitar avaliação ou orçamento pelo WhatsApp, já que os preços não serão exibidos.
- Não haverá uma página separada de política de privacidade ou termos de uso no protótipo; o aceite ficará no formulário.
- Os horários de início dos atendimentos seguirão intervalos de 30 minutos.
- O primeiro protótipo usará dados completamente fictícios.
- O protótipo inicial terá três dentistas fictícios e dez procedimentos genéricos.
- Prioridades do MVP: apresentação da clínica, agendamento e catálogo de procedimentos.
- A área administrativa será acessada pela rota protegida `/admin`.
- A integração com o WhatsApp será implementada depois do primeiro protótipo.
- A página inicial terá um botão que direciona o visitante ao catálogo de procedimentos.
- A página inicial seguirá a ordem: destaque, procedimentos, equipe, depoimentos, chamada para agendamento e contato.
- O formulário de agendamento ficará dentro da página inicial.
- O envio do agendamento será simulado no primeiro protótipo.
- O nome fictício da clínica será “Durante Odonto”.
- O texto institucional do destaque será definido posteriormente.
- A equipe será exibida em cartões com nome e descrição, sem fotos.
- A seção de depoimentos terá cinco avaliações fictícias.
- Frontend: React com Vite.
- Backend: Node.js com JavaScript.
- Banco de dados: MongoDB.
- Frontend e backend ficarão no mesmo repositório, organizados em `/frontend` e `/backend`.
- O protótipo visual original não persistia no MongoDB; o backend atual já possui models e rotas para persistência.
- O backend já implementa autenticação de administrador, proteção global de `/admin` e rotas administrativas para procedimentos, dentistas, agenda e bloqueios.
- A integração do formulário e do painel administrativo do frontend com essas rotas continua pendente.
- A identidade visual usará uma base branca ou cinza-clara com azul como cor de destaque, mantendo estética minimalista.
- O uso de imagens e vídeos de pacientes deverá considerar autorização e privacidade.
- A direção visual será minimalista, clara e clínica.

## Diretrizes de UI e UX (Design System)

Referência visual construída no Paper para orientar o desenvolvimento em `/frontend` e futuras revisões por outras IAs.

### Atmosfera e direção visual

- **Conceito**: névoa costeira / clínica serena — estética minimalista, clara, precisa e acolhedora, evitando o clichê de branco puro com azul hospitalar saturado.
- **Ritmo de superfícies**: seções alternam entre cinza-gelo quase branco (`#F5F7F9`) e faixas suaves em azul bem claro (`#E8F1F7`) para separar blocos sem depender de sombras pesadas ou excesso de bordas.
- **Minimalismo funcional**: bastante respiro vertical (`96px` no desktop / `48px` no mobile), bordas finas (`1px`) em vez de sombras e contraste forte na tipografia para leitura confortável.

### Paleta de cores (tokens)

| Token CSS | Hex | Uso |
| --- | --- | --- |
| `--color-surface` | `#F5F7F9` | Fundo principal (cinza bem claro quase branco) |
| `--color-surface-elevated` | `#FBFDFF` | Cards, campos de formulário e botões claros |
| `--color-surface-blue` | `#E8F1F7` | Faixas alternadas, badges suaves e trilho do seletor |
| `--color-surface-blue-strong` | `#D8E8F2` | Fundos de mídia/vídeo e destaques gráficos leves |
| `--color-border` | `#DCE5EC` | Divisórias e bordas sobre fundo cinza claro |
| `--color-border-blue` | `#C4D9E8` | Divisórias e bordas sobre faixas azul claro |
| `--color-ink` | `#16222C` | Títulos e texto principal (alto contraste) |
| `--color-ink-muted` | `#4B5E6D` | Textos secundários e descrições |
| `--color-ink-subtle` | `#5E7382` | Legendas, placeholders e metadados (CRO, duração) |
| `--color-accent-soft` | `#9CC2DA` | Detalhes gráficos e indicadores inativos |
| `--color-accent` | `#3B7496` | Cor primária de ação (botões, card de avaliação em destaque, ícones ativos) |
| `--color-accent-deep` | `#28546E` | Ênfase, textos de ação/links, hover e ícones sobre azul claro |

- **Branco puro (`#FFFFFF`)**: usado em texto sobre botões `--color-accent` e sobre o card destacado de avaliação.

### Tipografia

- **Família**: `DM Sans` (`--font-sans`), pesos `400` (regular), `500` (médio) e `600` (semibold).
- **Escala (tokens)**:
  - `--text-xs`: `12px` — kickers em caixa alta (`letter-spacing: 0.06em–0.08em`), badges, CRO, notas de apoio.
  - `--text-sm`: `14px` — navegação, labels, descrições curtas e botões secundários.
  - `--text-base`: `16px` — corpo de texto e subtítulos de seção.
  - `--text-lg`: `20px` — títulos de cards.
  - `--text-xl`: `28px` — títulos de seção no mobile.
  - `--text-2xl`: `40px` — títulos de seção no desktop (`letter-spacing: -0.03em`).
  - `--text-hero`: `58px–60px` — headline da Hero no desktop (`letter-spacing: -0.035em`, `36px` no mobile).
- **Regra tipográfica**: usar `px` para tamanho e `line-height`, `em` para `letter-spacing`, e evitar palavras isoladas (órfãs) na última linha dos títulos.

### Espaçamento, raios e breakpoints

- **Espaçamento**: `--spacing-sm` (`8px`), `--spacing-md` (`16px`), `--spacing-lg` (`24px`), `--spacing-xl` (`40px`), `--spacing-2xl` (`64px`), `--spacing-3xl` (`96px`).
- **Padding lateral**: `80px` no desktop (`1440px`) e `20px` no mobile (`390px`).
- **Raios**: `--radius-sm` (`6px`), `--radius-md` (`12px` inputs/thumbs), `--radius-lg` (`16px–20px` cards e formulário), `--radius-pill` (`999px` botões, kickers, badges e seletor de modo).
- **Breakpoints**: desktop `1440px` (`--breakpoint-desktop`) e mobile `390px` (com prioridade para celular).

### Padrões de UI e decisões de UX por seção

- **Header**: logo `Durante Odonto` à esquerda, links centrais (`Início`, `Procedimentos`, `Equipe`, `Depoimentos`, `Serviços`, `Contato`) e botão principal **Agendar consulta** à direita. No mobile: logo, botão compacto **Agendar** e menu hambúrguer.
- **Hero (`Início`)**:
  - Fundo com foto de consultório moderno minimalista + overlay em gradiente translúcido (`rgba(245,247,249,0.90)` → `rgba(216,232,242,0.22)`) para impacto visual sem perder contraste.
  - Métricas (`12 anos`, `98% de pacientes satisfeitos`, `CRO-SP 48.210`) incorporadas naturalmente ao subtítulo, com destaque sutil em semibold.
  - Recorte transparente de dentista à direita, sem moldura/quadrado, apoiado na base ocupando **≥ 90% da altura da seção**.
- **Procedimentos (`Na Prática`)**:
  - Subtítulo posicionado logo abaixo do título, próximo ao vídeo em destaque.
  - Vídeo principal à esquerda (categoria, duração, descrição e resultado em texto) + lista compacta de outros vídeos à direita.
  - Link externo **`Veja também em: @duranteodonto`** posicionado acima da lista de vídeos à direita (e acima da lista empilhada no mobile).
- **Equipe**:
  - Carrossel horizontal de **3 cartões sem foto**, contendo monograma circular (iniciais), CRO, nome, especialidades, descrição curta e indicação de agenda própria (`Seg a Sáb`).
  - Controles circulares (`←` `→`) e pontos indicadores abaixo dos cartões.
- **Depoimentos**:
  - 5 avaliações fictícias em fundo azul claro (`#E8F1F7`), com estrelas em `--color-accent`, citação curta, nome abreviado e procedimento realizado.
- **Serviços**:
  - Grade `3×2` de cards (empilhados no mobile) escritos em **linguagem simples para leigos**: nome técnico + subtítulo óbvio + explicação curta + rodapé `Ideal para: ...` + duração/`Avaliação` sem exibir preços.
  - 6º card em **destaque invertido** (`#3B7496` com texto branco e botão branco **Agendar avaliação →**): *“Não sabe qual tratamento precisa?”*, orientando a pedir avaliação/orçamento pelo WhatsApp.
  - Rodapé indicando que os 5 cards principais fazem parte de um catálogo inicial com 10 procedimentos.
- **Agendamento & Contato**:
  - Informações diretas à esquerda: telefone (mesmo número do WhatsApp), e-mail, `Avenida Paulista, 2001, São Paulo` e horário `Segunda a sábado, das 8h às 18h`, sem promessa de resposta no mesmo dia útil.
  - Formulário em card `--color-surface-elevated` com **seletor segmentado no topo** para alternar entre **`Agendar conversa`** e **`Marcar consulta`**.
  - Campos no modo **Marcar consulta**: nome completo, telefone (obrigatório), e-mail (opcional), serviço desejado (com duração), **dentista (opcional — padrão “Sem preferência”)**, data preferida, horário em **intervalos de 30 min** e observações opcionais.
  - Checkbox obrigatório de **aceite da política de privacidade e autorização para receber atualizações pelo WhatsApp**.
  - Botão **Solicitar agendamento** acompanhado de aviso claro de que a solicitação fica **pendente de aprovação pela clínica** com acompanhamento via WhatsApp.
- **Footer**: barra horizontal minimalista sobre `#F5F7F9` com logo, links centralizados e `© 2026 Durante Odonto. CRO-SP 48.210.`.

### Acessibilidade e boas práticas de implementação

- Usar sempre **ícones SVG inline** limpos (nunca emojis como ícones).
- Garantir **contraste mínimo legível** em textos pequenos (especialmente `< 16px`), evitando cinzas muito claros para corpo de texto.
- Respeitar **alinhamento em trilhos verticais** para listas, linhas de contato e ícones repetidos.
- Em telas móveis, manter áreas de toque confortáveis (altura mínima de `42px–46px` em inputs e botões).
- Ao integrar imagens/vídeos reais de pacientes no futuro, validar autorização de uso e privacidade.


## Modelagem do banco de dados (MongoDB)

Implementação no backend com Mongoose.

### Decisões

- Agendamento pendente já segura o horário.
- Telefone é obrigatório; e-mail é opcional.
- Com "Sem preferência", o backend escolhe um dentista livre e grava o `dentistaId`. Se a inserção falhar por conflito, tenta o próximo.

### Coleções

- `procedimentos`: nome, descricao, duracaoMin, ativo
- `dentistas`: nome, cro, descricao, especialidades, expediente [{ diaSemana, inicio, fim }], ativo
- `agendamentos`: dentistaId, procedimentoId, duracaoMin (cópia), paciente { nome, telefone, email }, inicio, fim, slots (blocos de 30 min), status, ocupaAgenda, observacoes, consentimentoEm, criadoEm
- `bloqueios`: dentistaId, inicio, fim, motivo
- `admins`: email, senhaHash

### Regras

- Datas salvas em UTC e exibidas no fuso de São Paulo.
- `status`: pendente, aprovado, recusado, cancelado, concluido. `ocupaAgenda` é false apenas em recusado e cancelado.
- Transições de status permitidas:
  - `pendente` → `aprovado`, `recusado` ou `cancelado`;
  - `aprovado` → `cancelado` ou `concluido`;
  - `recusado`, `cancelado` e `concluido` são estados finais e não podem ser reabertos;
  - solicitar novamente o status atual é uma operação idempotente, sem alteração;
  - cancelamento só deve ser registrado depois que a clínica receber a solicitação pelo WhatsApp.
- A alteração administrativa usa `PATCH /admin/agendamentos/:id/status`, protegido por autenticação. Status inválido responde `400`, transição não permitida responde `409` e agendamento inexistente responde `404`.
- Um horário é oferecido só se a duração inteira couber no expediente, sem sobrepor agendamentos ativos ou bloqueios.
- Contra reserva dupla:

```js
db.agendamentos.createIndex(
  { dentistaId: 1, slots: 1 },
  { unique: true, partialFilterExpression: { ocupaAgenda: true } }
);
```

### Operação e proteção da API

- `GET /api/health` é liveness; `GET /api/health/ready` responde `503` quando o MongoDB não está conectado.
- Helmet aplica cabeçalhos de segurança HTTP.
- CORS permite origens explícitas configuradas em `FRONTEND_ORIGINS`; em desenvolvimento, o padrão é `http://localhost:5173`. Produção exige configuração explícita e credenciais são permitidas para o cookie de sessão.
- O limite geral padrão é 120 requisições por IP a cada 15 minutos (`API_RATE_LIMIT_MAX` e `API_RATE_LIMIT_WINDOW_MS`). Login tem limite adicional de 5 tentativas por 15 minutos.
- Os contadores usam uma coleção MongoDB com expiração TTL e hash do IP. Se MongoDB estiver desconectado, o limitador usa memória local.
- `TRUST_PROXY_HOPS` define quantos proxies confiáveis o Express considera; o padrão é `0`.
- Logs HTTP estruturados usam Pino, registram método, rota sem query, status, duração e request ID; corpos, cookies e cabeçalhos de autorização não são registrados.
- O servidor valida configuração de produção, implementa encerramento gracioso e separa liveness de readiness.
- Testes automatizados: `npm run test:backend`; lint: `npm run lint`.
