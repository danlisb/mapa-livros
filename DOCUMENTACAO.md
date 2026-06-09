# Documentação do Processo — Mapa de Livros

Este documento descreve **todo o processo de obtenção do projeto**, com destaque
para **a interação com a Inteligência Artificial** desde o momento em que comecei a
tratar a especificação da Atividade 10. O trabalho é individual e foi desenvolvido
com apoio de IA, conforme permitido pelo enunciado ("usar uma IDE ou console
oferecendo apoio para IA").

- **Ferramenta de IA utilizada:** Claude Code (assistente de programação no
  terminal), modelo Claude Opus 4.8.
- **Forma de trabalho:** a IA não foi usada como um gerador de código "cego". Adotamos
  um fluxo estruturado — *brainstorming → especificação → plano → implementação com
  testes → verificação* — em que cada etapa foi revisada e aprovada por mim antes de
  avançar.

---

## 1. Tratamento da especificação

Entreguei à IA o enunciado completo da atividade. Em vez de já sair programando, a
IA primeiro **explorou o contexto** (diretório vazio, sem repositório git, Node 22
disponível) e propôs conduzir o trabalho por etapas, começando por entender e fechar
as decisões antes de escrever qualquer código.

A especificação já era bastante detalhada (React + Vite, Open Library, REST Countries,
Leaflet/React Leaflet, tratamento de erros). Por isso, a fase de levantamento foi
curta e objetiva.

## 2. Decisões tomadas (brainstorming com a IA)

A IA me apresentou poucas escolhas de fato relevantes, cada uma com recomendação e
justificativa. Minhas decisões:

| Pergunta da IA | Minha escolha | Motivo |
| --- | --- | --- |
| Estilização | **CSS puro** | Sem dependências extras; `npm install` leve e fácil de explicar. |
| Biblioteca de mapa | **React Leaflet** | Componentes idiomáticos em React. |
| Idioma de código/UI | **Inglês** (documentação em português) | Convenção em código; entrega em PT-BR. |
| Teste unitário | **Incluir** | Demonstra cuidado com qualidade. |

A IA também propôs (e eu aceitei) manter o escopo enxuto, deixando de fora itens que
seriam "exageros" para o trabalho: destaque de países por polígonos (GeoJSON),
paginação, modo escuro e bibliotecas de estado global (React Query/Redux).

## 3. A descoberta técnica mais importante: códigos de idioma incompatíveis

Ao analisar as duas APIs, a IA identificou um problema que **quebraria a aplicação
silenciosamente** se passasse despercebido:

- A **Open Library** retorna o idioma como código **MARC 21** (ISO 639-2/B):
  `eng`, `por`, `fre`, `ger`, `chi`, `dut`…
- A **REST Countries** indexa idiomas por **ISO 639-3** / nome:
  `eng`, `por`, `fra`, `deu`, `zho`, `nld`…

Para vários idiomas os códigos **divergem** (`fre` ≠ `fra`, `ger` ≠ `deu`,
`chi` ≠ `zho`, `dut` ≠ `nld`, `gre` ≠ `ell`). Se eu enviasse o código da Open Library
direto para a REST Countries, idiomas como **francês e alemão retornariam vazio** sem
nenhum erro aparente.

**Solução adotada:** uma tabela de mapeamento `MARC → { código ISO, nome em inglês }`
em `src/utils/languages.js`, e consultar a REST Countries **pelo nome do idioma**
(`/lang/french`), que é o caminho robusto.

Esse foi o ponto em que o apoio da IA mais agregou: ela trouxe um conhecimento de
domínio (a diferença entre os padrões de código de idioma) que eu provavelmente só
descobriria depois de muito tempo depurando "resultados vazios".

## 4. Especificação e plano

Antes de programar, a IA produziu dois documentos, que revisei e aprovei:

- **Documento de design** — `docs/superpowers/specs/2026-06-09-mapa-livros-design.md`:
  objetivo, decisões, o problema MARC×ISO, arquitetura de componentes, fluxo de dados,
  casos de borda e entregáveis.
- **Plano de implementação** — `docs/superpowers/plans/2026-06-09-mapa-livros.md`:
  o projeto quebrado em 9 tarefas pequenas, cada uma com o código completo e os
  comandos de verificação.

## 5. Implementação

A implementação seguiu o plano, tarefa a tarefa:

1. **Scaffold** do projeto Vite + React (criação manual dos arquivos, já que o
   diretório tinha `.git` e `docs/`), seguido de `npm install` e build de validação.
2. **Utilitário de idioma com TDD** — primeiro escrevi (com a IA) o teste que falha,
   depois a implementação que faz os 4 testes passarem. O teste cobre justamente o
   caso de código divergente (`fre` → `french`), o caso igual (`eng` → `english`),
   case-insensitive e código desconhecido (retorna `null`).
3. **Camadas de API** (`openLibrary.js`, `restCountries.js`) com `fetch`, normalizando
   as respostas para formatos simples consumidos pela UI. Aqui a IA tratou um detalhe
   importante: a REST Countries responde **HTTP 404 quando nenhum país fala o idioma**,
   então esse caso é convertido em lista vazia (e não em erro).
4. **Componentes React** — `SearchBar`, `StatusMessage` (reaproveitável para
   loading/erro/vazio), `BookCard`, `BookList`, `BookDetails` e `CountryMap` (mapa com
   `CircleMarker` por país, evitando o problema do ícone padrão do Leaflet no Vite).
5. **Orquestração no `App.jsx`** — estado da busca e dos países, com máquinas de estado
   simples (`idle`/`loading`/`done`/`empty`/`no-language`/`error`) para cobrir todos os
   casos de borda exigidos pela especificação.
6. **Estilização** em CSS puro, com layout responsivo (lista de resultados + painel de
   detalhes/mapa).

## 6. Verificação

Além dos testes unitários e do build de produção, exercitei os módulos contra as
**APIs reais** para confirmar o fluxo ponta a ponta. Resultados observados:

- Busca por um título retornou 20 resultados, com idioma e URL de capa válidos.
- Caso divergente confirmado: `fre` → `french` retornou **46 países** com coordenadas
  (ex.: Suíça, Camarões); `ger` → `german` retornou 6 países (Alemanha, Áustria, …).
  Isso comprova que a estratégia de consultar pelo **nome** resolve a divergência de
  códigos.
- Idioma não mapeado (`lat`) → `resolveLanguage` retorna `null`, levando à mensagem
  "No countries found for this language".
- O servidor de desenvolvimento (`npm run dev`) sobe e serve a página corretamente.

## 7. Um episódio de revisão crítica (não aceitar a IA cegamente)

Durante a implementação, percebi que a IA estava registrando os commits do git com um
e-mail que **não era o da minha conta pessoal do GitHub**. Interrompi o processo,
apontei o erro, e pedimos a correção: a identidade local do repositório foi ajustada
para a minha conta pessoal e ficou combinado refazer os commits com a identidade certa
antes de qualquer envio ao GitHub.

Registro isso de propósito: faz parte do uso responsável de IA **revisar e corrigir** o
que a ferramenta faz, em vez de aceitar tudo automaticamente.

## 8. Papéis: o que veio da IA e o que foi decisão minha

- **IA:** conhecimento de domínio (incompatibilidade MARC×ISO, 404 da REST Countries,
  o problema do ícone do Leaflet no Vite), estruturação do projeto em componentes,
  geração do código e dos testes, e a disciplina de verificar cada etapa.
- **Eu:** as decisões de projeto (CSS puro, React Leaflet, idioma, escopo), a aprovação
  de cada etapa, e a revisão crítica (incluindo a correção da identidade do git).

## 9. Como executar (resumo)

```bash
npm install
npm run dev
```

Instruções completas e estrutura do projeto estão no [`README.md`](./README.md).
