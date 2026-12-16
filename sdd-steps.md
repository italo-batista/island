# Island — Plano de desenvolvimento SDD (Spec Kit)

Este arquivo tem duas partes:

1. **Contexto e decisões**: o porquê das escolhas. Não é para colar no Spec Kit.
2. **Comandos**: o texto exato para rodar no Orca, na ordem.

---

## Parte 1 — Contexto e decisões

### Stack
- **Next.js (App Router) + TypeScript + Tailwind CSS**, hospedado na **Vercel Hobby**.
  - O Next.js é mantido pela própria Vercel. Deploy, cache estático, `next/image` e `next/font` funcionam sem configuração extra.
  - O roadmap tem newsletter (precisa de endpoint seguro) e player de áudio (interatividade). O Next.js entrega páginas 100% estáticas no MVP e permite adicionar rotas de API depois, sem trocar de framework. Por isso ele foi escolhido em vez do Astro.
- **i18n:** `next-intl` (ativo, releases frequentes).
- **Conteúdo MDX:** loader próprio e pequeno: `gray-matter` (frontmatter) + `zod` (validação no build) + `next-mdx-remote/rsc` (renderização). É o mesmo modelo do Portfolio Blog Starter da Vercel.
  - **Não usar Contentlayer:** foi descontinuado.
  - **Não usar Velite:** em dez/2026 ela estava na versão 0.x, tinha um único mantenedor e o último release foi em jun/2026.
  - **Content Collections** foi a alternativa considerada. É ativa, mas também tem um único mantenedor.
  - O loader próprio tem cerca de 50 linhas e só depende de bibliotecas muito usadas. Se o renderizador morrer, troca-se só ele (por exemplo, por `@next/mdx`).

### Decisões já tomadas
| Tema | Decisão |
|---|---|
| Idioma padrão | **PT**, porque é o idioma original. A raiz `/` vai para `/pt`, ou para o idioma salvo se o visitante já escolheu um. Sem detecção por `Accept-Language`. |
| Tema | **Dois estados: claro e escuro.** Na primeira visita segue o sistema operacional. Um botão alterna; a escolha fica salva. Sem flash ao carregar. |
| Home | A Spec 001 entrega a Home sem lista de posts. A lista de posts recentes entra na Spec 002. |
| Post sem tradução | No idioma que não tem o post: não aparece na listagem. A URL direta mostra a lista do blog com o aviso "available in Portuguese" e um link para a versão PT. |
| Branching | Branches de feature → PR → `main`. A Vercel gera uma URL de preview por PR. `main` = produção. |
| Versionamento | O arquivo `VERSION` (SemVer) e o `CHANGELOG.md` (Keep a Changelog) são atualizados a cada release. |
| Comandos Spec Kit | Formato com hífen: `/speckit-specify` etc. |

### Tradução PT → EN (Spec 003)
- **Fonte única:** escrever apenas em PT (posts `pt.mdx`, CV `cv/pt.json`, UI `messages/pt.json`).
- **Nunca traduzir em runtime nem durante o build da Vercel.** Isso gastaria tokens a cada deploy e impediria editar o inglês à mão.
- **Fluxo:** um script ou GitHub Action envia o PT a um LLM, que gera o EN e abre um PR.
  - O frontmatter EN guarda `sourceHash` (hash do PT) e `translationStatus` (`auto` | `reviewed`).
  - Arquivos `reviewed` só são reescritos se o PT mudar.
- **Custo:** é a única parte do MVP que pode custar dinheiro (tokens do LLM). Para controlar:
  - rodar sob demanda (`workflow_dispatch` ou `npm run translate`), não a cada push;
  - usar o tier gratuito de algum provedor.
- **Alternativa pronta:** Lingo.dev (CLI + GitHub Action).

### Currículo (CV): web + impressão + PDF
- **Fonte única:** `content/cv/pt.json` e `en.json`.
- A página `/[locale]/about` renderiza esses dados e tem CSS `@media print`.
- O PDF é gerado **fora da Vercel**: script Playwright → `public/cv-pt.pdf` e `public/cv-en.pdf`. Rodar Chromium numa função da Vercel Hobby estoura o limite de tamanho e o timeout.
- O hash da fonte é gravado junto ao PDF. **O CI falha se o PDF estiver desatualizado.**

### CI e testes — custo zero
- **Playwright:** ferramenta open source da Microsoft, gratuita. Abre um navegador de verdade (Chromium) e simula um visitante: clica, troca idioma, verifica o que aparece. Já é usada para gerar o PDF, então não adiciona dependência nova.
- **GitHub Actions:** minutos ilimitados em repositórios públicos (`italo-batista/island` é público). Custo: R$ 0.
- **O CI roda:** lint, typecheck, build, smoke tests Playwright (idioma, tema, rotas, impressão) e a checagem do PDF do CV.

---

## Parte 2 — Comandos

### Passo 1: Constituição

```text
/speckit-constitution
SUBSTITUIR a constituição atual por completo. Remover todos os princípios I–VII atuais (microsserviços, Docker/Kubernetes, Prometheus/Grafana, alertas, runbooks, branch dev) e as seções que dependem deles. Nova versão: 2.0.0 (MAJOR), com Sync Impact Report explicando a remoção.

Contexto: site pessoal minimalista (Home, Blog e Sobre/Currículo), desenvolvido no Orca, focado em manutenção de longo prazo e custo zero na Vercel Hobby.

Princípios:
1. Custo zero na Vercel Hobby: páginas públicas usam geração estática (SSG). Proibido depender de banco pago ou de processamento pesado em runtime (geração de PDF, tradução sob demanda) em Serverless Functions. Preferir sempre ferramentas gratuitas; qualquer serviço pago deve ser opcional e justificado no plano.
2. Bilíngue com PT como fonte: Português é o idioma fonte e o padrão. A raiz `/` leva a `/pt`, ou ao idioma salvo pelo visitante; sem detecção por Accept-Language. Inglês é mantido em paridade por arquivos versionados no Git, com metadados de automação de tradução (sourceHash, translationStatus) que nunca sobrescrevem uma revisão humana.
3. Simplicidade visual e acessibilidade: estética limpa e tipográfica. Tema com dois estados (claro/escuro): segue o sistema operacional na primeira visita, um botão alterna, a escolha persiste, sem flash ao carregar. Conformidade WCAG AA e Lighthouse >= 95 nas páginas públicas.
4. Conteúdo tipado e validado no build: todo conteúdo (posts, CV, textos de UI) tem schema; conteúdo inválido faz o build falhar.
5. Fonte única para o currículo: a página Sobre/Currículo e os PDFs para download derivam dos mesmos dados estruturados. O CI falha se um PDF estiver desatualizado em relação à fonte.
6. Arquitetura extensível sem excesso: o schema de posts prevê campos opcionais futuros (ex.: audioUrl) e a estrutura de rotas permite adicionar Route Handlers (ex.: newsletter) sem refatorar o núcleo. Não construir nada antes de ser necessário.
7. Qualidade automatizada: o CI (GitHub Actions) roda em todo PR e push para main: lint, typecheck, build e smoke tests de navegador (troca de idioma, tema, rotas principais, layout de impressão). Toda mudança de comportamento adiciona ou atualiza testes.
8. Versionamento e fluxo: arquivo `VERSION` (SemVer) e `CHANGELOG.md` (Keep a Changelog) atualizados a cada release; tag de release igual ao VERSION. Trabalho em branches de feature com PR para main; main é produção (deploy automático na Vercel) e cada PR tem preview.

Nomes de bibliotecas não pertencem à constituição; ficam nos planos de cada feature.
```

---

### Passo 2: Spec 001 — Fundação, tema, i18n, Home e Sobre/CV

```text
/speckit-specify
Construir a fundação do site pessoal minimalista bilíngue (PT/EN), inspirado no visual limpo do Portfolio Blog Starter da Vercel e na fluidez de tema/idioma do Candeia.blog.

Requisitos:
1. Navegação global, idioma e tema:
   - Cabeçalho minimalista com links para Home, Blog e Sobre/Currículo. O link Blog pode levar a uma página "em breve" até a Spec 002.
   - Seletor de idioma (PT | EN) que mantém o usuário na página equivalente ao trocar de idioma e salva a escolha.
   - Na raiz (`/`), redirecionar para o idioma salvo; sem escolha salva, para `/pt`. Não usar Accept-Language.
   - Botão de tema com dois estados (claro/escuro). Na primeira visita, o tema segue o sistema operacional. Ao clicar, alterna e salva a escolha. Sem flash de tema errado ao recarregar.
   - `hreflang` alternates entre as versões PT e EN de cada página, com `x-default` apontando para PT.
2. Home:
   - Apresentação curta e objetiva, com links de contato e redes.
   - Sem lista de posts nesta spec (entra na Spec 002).
3. Sobre & Currículo (web + impressão + PDF):
   - Seção "Sobre mim" + currículo completo estruturado (experiência, formação, habilidades, idiomas).
   - Estilo `@media print` dedicado: Ctrl+P gera um documento limpo, sem cabeçalho/rodapé do site, botão de tema, seletor de idioma ou outros botões.
   - Link visível "Baixar CV em PDF" que entrega o PDF estático do idioma ativo.
   - O PDF deve ser idêntico ao conteúdo da página; se a fonte do CV mudar sem o PDF ser regenerado, o CI deve falhar.
4. Qualidade:
   - CI no GitHub Actions: lint, typecheck, build, smoke tests de navegador e checagem de PDF desatualizado.
   - Criar `VERSION` e `CHANGELOG.md` iniciais.
```

Refinamento e execução:

```text
/speckit-clarify
```

```text
/speckit-plan
Usar Next.js App Router + TypeScript estrito + Tailwind CSS + next-intl.
- Rotas em `src/app/[locale]/` (`pt`, `en`) com `generateStaticParams`; textos de UI em `messages/pt.json` e `messages/en.json`.
- Tema com `next-themes` (ou script inline equivalente no `<head>`), atributo `class` para o modo escuro do Tailwind, padrão vindo do sistema, botão alternando apenas light/dark.
- CV em `content/cv/pt.json` e `content/cv/en.json`, validados com Zod.
- Script `scripts/generate-cv-pdf.ts` (Playwright) que abre a rota renderizada em modo print e salva `public/cv-pt.pdf` e `public/cv-en.pdf`, gravando o hash da fonte (ex.: `public/cv-pdf.hash.json`). Rodar localmente com `npm run cv:pdf`; o CI só verifica se o hash bate. Chromium nunca roda na Vercel.
- `.github/workflows/ci.yml`: lint, typecheck, build, Playwright smoke tests e checagem do hash do PDF. Tudo gratuito (repo público).
```

```text
/speckit-tasks
```

```text
/speckit-checklist Validar: ausência de flash de tema; tema inicial seguindo o sistema e alternância persistida; raiz redirecionando para /pt ou para o idioma salvo; troca de idioma mantendo a página equivalente; hreflang e x-default; layout de impressão; PDFs presentes e com hash atualizado; CI verde.
```

```text
/speckit-analyze
```

```text
/speckit-implement
```

---

### Passo 3: Spec 002 — Blog MDX, SEO e RSS

```text
/speckit-specify
Adicionar o Blog bilíngue em MDX, inspirado na leitura simples do Portfolio Blog Starter e na estrutura multilíngue com RSS do Candeia.blog.

Requisitos:
1. Estrutura de conteúdo:
   - Posts em MDX organizados por slug compartilhado e idioma (mesmo slug em PT e EN).
   - Rascunhos (`published: false`) não aparecem em produção.
   - Frontmatter preparado para a automação de tradução (`sourceHash`, `translationStatus: "source" | "auto" | "reviewed"`) e para o futuro player de áudio (`audioUrl` opcional). Frontmatter inválido faz o build falhar.
2. Listagem (`/pt/blog`, `/en/blog`):
   - Ordem cronológica decrescente, apenas posts publicados que existem no idioma ativo.
   - Cada item: título, data formatada no padrão do idioma, tempo estimado de leitura, resumo curto e tags opcionais.
3. Página do post:
   - Tipografia otimizada para leitura longa; syntax highlighting que funciona nos temas claro e escuro; citações, listas, imagens otimizadas e âncoras nos subtítulos.
   - Metadados de SEO, OpenGraph/Twitter Cards e `hreflang` entre as versões PT e EN do mesmo post.
   - Aviso discreto quando `translationStatus === "auto"` ("Tradução automática").
   - Post sem tradução no idioma ativo: acessar a URL (ou trocar de idioma num post) mostra a listagem do blog desse idioma com o aviso "Este post está disponível em [outro idioma]" e um link para a versão existente.
   - Área do player de áudio prevista no cabeçalho do post, mas sem renderizar UI vazia enquanto não houver `audioUrl`.
4. Home:
   - Adicionar a lista dos posts mais recentes no idioma atual.
5. Feeds RSS:
   - Feeds RSS 2.0 válidos em `/pt/rss.xml` e `/en/rss.xml` (título, descrição, link canônico, data).
   - Autodiscovery no `<head>` (`<link rel="alternate" type="application/rss+xml">`) e link visível no rodapé ou no blog.
6. Qualidade:
   - Smoke tests para listagem, página de post, fallback sem tradução e feeds RSS.
```

Refinamento e execução:

```text
/speckit-clarify
```

```text
/speckit-plan
Arquivos `content/posts/<slug>/pt.mdx` e `en.mdx`. Loader próprio: `gray-matter` para o frontmatter + schema Zod (validação no build, incluindo `sourceHash`, `translationStatus` e `audioUrl` opcionais) + `next-mdx-remote/rsc` para renderizar. Não usar Contentlayer nem Velite. Tailwind Typography para o corpo do post. `rehype-pretty-code` (Shiki) com temas duplos claro/escuro, gerado estaticamente. Feeds RSS via Route Handlers estáticos (`export const dynamic = "force-static"`), servidos pela CDN sem custo de função.
```

```text
/speckit-tasks
```

```text
/speckit-analyze
```

```text
/speckit-implement
```

---

### Passo 4: Spec 003 — Automação de tradução PT → EN

Rodar logo depois que o Blog funcionar.

```text
/speckit-specify
Criar o fluxo automatizado de tradução do Português (fonte) para o Inglês (destino), permitindo revisão humana sem perder edições manuais.

Requisitos:
1. Detecção de mudanças:
   - Identificar posts (`pt.mdx`), currículo (`cv/pt.json`) e textos de UI (`messages/pt.json`) novos ou modificados, comparando o hash do PT atual com o `sourceHash` do equivalente em EN.
2. Regras de tradução:
   - Traduzir título, resumo, corpo e textos de UI com tom natural, técnico e profissional.
   - Preservar intactos: blocos de código, nomes de variáveis e comandos, URLs, tags de componentes MDX/JSX e a estrutura JSON.
3. Proteção de revisão humana:
   - Arquivos gerados recebem `translationStatus: "auto"`.
   - Arquivo EN com `translationStatus: "reviewed"` e `sourceHash` igual ao PT: não reescrever.
   - PT alterado depois da revisão: regerar como `auto`, num PR, para o diff ficar visível.
4. Execução e custo:
   - Rodar via script local (`npm run translate`) e via GitHub Action manual (`workflow_dispatch`), abrindo um PR com os arquivos traduzidos. Não rodar automaticamente a cada push, para controlar o custo de tokens.
   - O provedor de LLM fica atrás de uma interface configurável; a chave de API fica apenas em GitHub Secrets ou em variável de ambiente local, nunca no repositório.
   - O PR aberto pela Action precisa disparar o CI (usar token de GitHub App ou PAT; o `GITHUB_TOKEN` padrão não dispara outros workflows).
   - Atualizar o PDF EN do CV quando o `cv/en.json` mudar.
```

Refinamento e execução: `/speckit-clarify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-analyze` → `/speckit-implement`.

---

### Futuro — rodar só depois do MVP publicado e validado na Vercel

#### Spec 004 (v1.1) — Newsletter

```text
/speckit-specify
Permitir que visitantes se inscrevam na newsletter do site para receber um e-mail automático sempre que um novo post for publicado.

Requisitos:
- Formulário minimalista no rodapé e ao final de cada post, pedindo o e-mail e registrando automaticamente o idioma atual (PT ou EN) do visitante.
- Inscrição com confirmação (double opt-in) e link de descadastro em 1 clique.
- Envio automático apenas quando um post inédito for publicado (não reenviar em edições ou correções), no idioma do assinante.
- Operar dentro de tiers gratuitos compatíveis com a Vercel Hobby (sem banco de dados pago nem workers persistentes).
```

Nota para o `/speckit-plan`: considerar Resend Audiences ou a API do Buttondown + GitHub Action que detecta posts novos no merge para `main` e dispara o envio. Confirmar os limites do tier gratuito na época.

#### Spec 005 (v2.0) — Áudio por post com voz clonada

```text
/speckit-specify
Adicionar a cada post a opção de ouvir o artigo completo narrado pela minha voz clonada, com geração automática, inspirada na experiência de áudio do site design-principles.info.

Requisitos:
- Player discreto no topo do post: play/pause, barra de progresso, tempo atual/total e velocidade 1x / 1.25x / 1.5x / 2x.
- O player só aparece quando há áudio disponível para aquele post e idioma.
- O áudio é gerado automaticamente na publicação ou em atualização substancial do post, a partir do texto limpo do MDX (sem URLs cruas; blocos de código longos removidos ou resumidos), no idioma correspondente (PT ou EN).
- O áudio não pode degradar a performance inicial da página nem gerar custo recorrente de servidor na Vercel Hobby.
```

Nota para o `/speckit-plan`: pipeline em GitHub Actions disparado ao criar ou alterar um post → script limpa o MDX → API de clonagem de voz (ex.: ElevenLabs) → upload do `.mp3` em storage gratuito (Cloudflare R2 ou Vercel Blob) → grava `audioUrl` no frontmatter. **Atenção ao custo:** clonagem de voz costuma exigir plano pago. Confirmar preço antes de especificar.
