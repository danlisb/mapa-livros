# Mapa de Livros — Documento de Design

**Data:** 2026-06-09
**Atividade:** Atividade 10 — Mapa de Livros (trabalho individual)

## 1. Objetivo

Aplicação web em **React + Vite** que permite pesquisar livros por título e visualizar,
em um mapa, os países relacionados ao idioma principal da obra selecionada.

APIs e bibliotecas obrigatórias:

- **Open Library API** — busca de livros.
- **REST Countries API** — consulta de países por idioma.
- **React Leaflet** — visualização geográfica.
- Consumo das APIs via `fetch`.

## 2. Decisões tomadas

| Decisão | Escolha | Motivo |
| --- | --- | --- |
| Estilização | CSS puro | Sem dependências extras; `npm install` leve; fácil de explicar. |
| Mapa | React Leaflet | Componentes idiomáticos em React (`MapContainer`, `CircleMarker`). |
| Idioma do código/UI | Inglês | Convenção comum em código. |
| Idioma da documentação | Português | Exigência do trabalho. |
| Destaque no mapa | `CircleMarker` por país | Sem assets de ícone (evita a quebra do ícone padrão do Leaflet no Vite) e sem GeoJSON pesado. |
| Camada de dados | Estado local no `App` + wrappers de `fetch` | React Query seria excesso para o escopo. |

## 3. O problema central: códigos de idioma incompatíveis

- A **Open Library** retorna o idioma como código **MARC 21** (ISO 639-2/B):
  `eng`, `por`, `fre`, `ger`, `chi`, `dut`, `gre`...
- A **REST Countries** indexa idiomas por **ISO 639-3** / nome:
  `eng`, `por`, `fra`, `deu`, `zho`, `nld`, `ell`...

Para vários idiomas os códigos divergem (`fre`≠`fra`, `ger`≠`deu`, `chi`≠`zho`,
`dut`≠`nld`, `gre`≠`ell`). Passar o código MARC direto para a REST Countries faria
francês, alemão e outros retornarem **vazio silenciosamente**.

**Solução:** uma tabela de mapeamento `MARC → { code ISO, nome em inglês }` em
`utils/languages.js`. A consulta à REST Countries é feita pelo **nome do idioma**
(`/lang/french`), que é o caminho robusto e cobre o caso de divergência de código.

## 4. Arquitetura

### Componentes

- `App.jsx` — orquestra o estado: termo de busca, resultados, livro selecionado,
  países, e estados de `loading`/`error` para cada operação.
- `components/SearchBar.jsx` — input de título + envio.
- `components/BookList.jsx` + `components/BookCard.jsx` — lista de resultados;
  clicar em um card seleciona a obra.
- `components/BookDetails.jsx` — título, autor, ano de publicação, idioma e capa
  (quando disponível).
- `components/CountryMap.jsx` — `MapContainer` com um `CircleMarker` + `Popup`
  (nome + bandeira) por país.
- `components/StatusMessage.jsx` — componente reaproveitável para mensagens de
  loading / erro / vazio.

### Camada de dados / utilitários

- `api/openLibrary.js` — `searchBooks(title)` →
  `https://openlibrary.org/search.json?title={title}`. Capa via `cover_i`
  (`https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`).
- `api/restCountries.js` — `getCountriesByLanguage(name)` →
  `https://restcountries.com/v3.1/lang/{name}?fields=name,latlng,languages,flags,cca2`.
- `utils/languages.js` — tabela `MARC → { code, name }` + `resolveLanguage(marc)`.

### Fluxo de dados

1. Usuário digita o título e envia → `searchBooks` → lista de resultados.
2. Usuário seleciona um livro → `BookDetails` é exibido.
3. Pega o idioma principal (`language[0]`) → `resolveLanguage` → nome em inglês.
4. `getCountriesByLanguage(nome)` → lista de países → `CircleMarker`s no mapa.

## 5. Tratamento de erros e casos de borda (exigido pela spec)

| Situação | Comportamento |
| --- | --- |
| Busca sem resultados | Mensagem "No books found for this title." |
| Obra sem idioma informado | Mensagem "This book has no language information." |
| Idioma sem países associados | Mensagem "No countries found for this language." |
| Idioma desconhecido pela tabela | Fallback: tenta o código original; se falhar, mensagem de "sem países". |
| Erro de rede/HTTP em qualquer API | Mensagem "Error while contacting the API. Please try again." |
| Requisições em andamento | Indicador de "carregando" (loading). |

## 6. Qualidade

- **Vitest** com um teste unitário para `resolveLanguage` (função pura): casos
  de código divergente (`fre` → `french`), código igual (`eng` → `english`) e
  código desconhecido (retorna `null`/fallback).

## 7. Entregáveis

- Código-fonte da aplicação (Vite + React).
- `README.md` — instruções de execução (`npm install`, `npm run dev`) e breve
  explicação das decisões.
- `DOCUMENTACAO.md` — narrativa em português de todo o processo de obtenção do
  projeto, destacando **toda a interação com a IA** desde o tratamento da
  especificação (interpretação da spec, decisões, o problema MARC×ISO e sua
  solução).

## 8. Como executar

```bash
npm install
npm run dev
```

## 9. Fora de escopo (YAGNI)

- Destaque de países por polígonos (GeoJSON) — possível enhancement futuro.
- Paginação de resultados, autenticação, modo escuro, i18n da UI.
- Camada de cache/estado global (React Query, Redux).
