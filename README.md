# Mapa de Livros

Aplicação web em **React + Vite** que permite pesquisar livros por título e visualizar,
em um mapa, os países relacionados ao **idioma principal** da obra selecionada.

- Busca de livros: **Open Library API**
- Países por idioma: **REST Countries API**
- Mapa: **React Leaflet** (Leaflet)
- Consumo das APIs com `fetch`

## Como executar

Pré-requisito: Node.js 18+ (desenvolvido com Node 22).

```bash
npm install
npm run dev
```

Abra a URL exibida no terminal (por padrão `http://localhost:5173`).

Outros comandos:

```bash
npm run build     # build de produção
npm run preview   # serve o build de produção
npm run test      # testes unitários (Vitest)
```

## Como usar

1. Digite o título de um livro e clique em **Search**.
2. Selecione uma obra na lista de resultados.
3. Veja os detalhes (título, autor, ano, idioma e capa quando disponível).
4. O mapa destaca, com marcadores, os países associados ao idioma principal do livro.

## Estrutura do projeto

```
src/
├── main.jsx                  # ponto de entrada; importa CSS global e do Leaflet
├── App.jsx                   # estado e orquestração do fluxo
├── index.css                 # estilos
├── api/
│   ├── openLibrary.js        # searchBooks(), coverUrl()
│   └── restCountries.js      # getCountriesByLanguage()
├── utils/
│   ├── languages.js          # resolveLanguage() + tabela MARC -> ISO
│   └── languages.test.js     # teste unitário
└── components/
    ├── SearchBar.jsx
    ├── StatusMessage.jsx
    ├── BookCard.jsx
    ├── BookList.jsx
    ├── BookDetails.jsx
    └── CountryMap.jsx
```

## Decisões principais

- **CSS puro** em vez de framework de estilos: mantém o `npm install` leve e sem
  configuração extra para explicar.
- **React Leaflet** (em vez de Leaflet imperativo): componentes idiomáticos em React.
- **`CircleMarker`** em vez de marcadores com ícone: evita o problema conhecido do
  ícone padrão do Leaflet quebrar sob o bundler do Vite, sem precisar de assets.
- **Mapeamento de idioma MARC → nome em inglês** (`src/utils/languages.js`): a Open
  Library devolve o idioma em código MARC 21 (ex.: `fre`, `ger`), enquanto a REST
  Countries usa ISO 639-3 / nome (`fra`, `deu`). Consultar a REST Countries pelo
  **nome do idioma** (`/lang/french`) torna a busca robusta mesmo quando os códigos
  divergem. Veja os detalhes em [`DOCUMENTACAO.md`](./DOCUMENTACAO.md).
- **Estado local no `App`** + wrappers de `fetch`: suficiente para o escopo; sem
  bibliotecas de estado global.

## Tratamento de erros e casos de borda

| Situação | Comportamento |
| --- | --- |
| Busca sem resultados | "No books found for this title." |
| Obra sem idioma informado | "This book has no language information." |
| Idioma sem países associados | "No countries found for this language." |
| Idioma não reconhecido pela tabela | Tratado como "sem países". |
| Erro de rede/HTTP em qualquer API | "Error while contacting the API. Please try again." |
| Requisições em andamento | Indicador de "carregando". |

## Documentação do processo

O arquivo [`DOCUMENTACAO.md`](./DOCUMENTACAO.md) descreve todo o processo de
construção e, em especial, **a interação com a IA** desde o tratamento da
especificação. Os documentos de design e plano estão em `docs/superpowers/`.
