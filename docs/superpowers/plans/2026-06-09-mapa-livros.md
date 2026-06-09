# Mapa de Livros Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React + Vite web app to search books (Open Library) and highlight, on a Leaflet map, the countries related to the selected book's main language (REST Countries).

**Architecture:** Single-page app. `App.jsx` holds all state and orchestrates two `fetch` data layers (`api/openLibrary.js`, `api/restCountries.js`). A pure mapping util (`utils/languages.js`) bridges the MARC 21 codes from Open Library to the ISO 639-3 / English names REST Countries expects. Presentational components render search, results, details and a `CircleMarker` map.

**Tech Stack:** React 18, Vite 5, React Leaflet 4 + Leaflet 1.9, Vitest 2, plain CSS.

---

## File structure

```
mapa-livros/
├── index.html
├── package.json
├── vite.config.js
├── README.md                     # run instructions + decisions
├── DOCUMENTACAO.md               # process + AI interaction narrative (PT-BR)
└── src/
    ├── main.jsx                  # React root + global CSS + leaflet CSS
    ├── App.jsx                   # state orchestration
    ├── index.css                 # styling
    ├── api/
    │   ├── openLibrary.js        # searchBooks(), coverUrl()
    │   └── restCountries.js      # getCountriesByLanguage()
    ├── utils/
    │   ├── languages.js          # resolveLanguage() + MARC table
    │   └── languages.test.js     # Vitest unit test
    └── components/
        ├── SearchBar.jsx
        ├── StatusMessage.jsx
        ├── BookCard.jsx
        ├── BookList.jsx
        ├── BookDetails.jsx
        └── CountryMap.jsx
```

---

## Task 1: Scaffold the Vite project

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`

We scaffold manually (instead of the interactive `npm create vite`) because the directory already contains `.git`, `.gitignore` and `docs/`.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "mapa-livros",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run"
  },
  "dependencies": {
    "leaflet": "^1.9.4",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "react-leaflet": "^4.2.1"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.4",
    "vite": "^5.4.10",
    "vitest": "^2.1.8"
  }
}
```

- [ ] **Step 2: Create `vite.config.js`**

```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
})
```

- [ ] **Step 3: Create `index.html`**

```html
<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Mapa de Livros</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- [ ] **Step 4: Create a temporary `src/App.jsx` placeholder**

```jsx
export default function App() {
  return <h1>Mapa de Livros</h1>
}
```

- [ ] **Step 5: Create `src/main.jsx`**

```jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import 'leaflet/dist/leaflet.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
```

- [ ] **Step 6: Create an empty `src/index.css`** (filled in Task 6)

```css
/* styles added in Task 6 */
```

- [ ] **Step 7: Install dependencies**

Run: `npm install`
Expected: completes without peer-dependency errors; `node_modules/` created.

- [ ] **Step 8: Verify the dev server boots, then stop it**

Run: `npm run build`
Expected: `vite build` succeeds and writes `dist/` (proves the toolchain works without needing an interactive server).

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json vite.config.js index.html src/
git commit -m "chore: scaffold Vite + React project"
```

---

## Task 2: Language mapping utility (TDD)

**Files:**
- Create: `src/utils/languages.js`
- Test: `src/utils/languages.test.js`

- [ ] **Step 1: Write the failing test**

`src/utils/languages.test.js`:

```js
import { describe, it, expect } from 'vitest'
import { resolveLanguage } from './languages'

describe('resolveLanguage', () => {
  it('maps a divergent MARC code to its ISO 639-3 code and English name', () => {
    expect(resolveLanguage('fre')).toEqual({ code: 'fra', name: 'french' })
    expect(resolveLanguage('ger')).toEqual({ code: 'deu', name: 'german' })
  })

  it('maps a code that is identical in both standards', () => {
    expect(resolveLanguage('eng')).toEqual({ code: 'eng', name: 'english' })
    expect(resolveLanguage('por')).toEqual({ code: 'por', name: 'portuguese' })
  })

  it('is case-insensitive', () => {
    expect(resolveLanguage('ENG')).toEqual({ code: 'eng', name: 'english' })
  })

  it('returns null for unknown, empty or missing codes', () => {
    expect(resolveLanguage('xyz')).toBeNull()
    expect(resolveLanguage('')).toBeNull()
    expect(resolveLanguage(undefined)).toBeNull()
  })
})
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm run test`
Expected: FAIL — `resolveLanguage` is not exported / module not found.

- [ ] **Step 3: Write the implementation**

`src/utils/languages.js`:

```js
// Maps MARC 21 (ISO 639-2/B) language codes returned by the Open Library API
// to the ISO 639-3 code and English name used by the REST Countries API.
// Several codes differ between the two standards (fre/fra, ger/deu, chi/zho,
// dut/nld, gre/ell), so we query REST Countries by the English name to stay robust.
const MARC_LANGUAGES = {
  eng: { code: 'eng', name: 'english' },
  por: { code: 'por', name: 'portuguese' },
  spa: { code: 'spa', name: 'spanish' },
  fre: { code: 'fra', name: 'french' },
  ger: { code: 'deu', name: 'german' },
  ita: { code: 'ita', name: 'italian' },
  dut: { code: 'nld', name: 'dutch' },
  rus: { code: 'rus', name: 'russian' },
  chi: { code: 'zho', name: 'chinese' },
  jpn: { code: 'jpn', name: 'japanese' },
  ara: { code: 'ara', name: 'arabic' },
  gre: { code: 'ell', name: 'greek' },
  heb: { code: 'heb', name: 'hebrew' },
  hin: { code: 'hin', name: 'hindi' },
  kor: { code: 'kor', name: 'korean' },
  swe: { code: 'swe', name: 'swedish' },
  pol: { code: 'pol', name: 'polish' },
  tur: { code: 'tur', name: 'turkish' },
  dan: { code: 'dan', name: 'danish' },
  nor: { code: 'nor', name: 'norwegian' },
  fin: { code: 'fin', name: 'finnish' },
  cze: { code: 'ces', name: 'czech' },
}

// Returns { code, name } for a MARC code, or null when unknown/missing.
export function resolveLanguage(marc) {
  if (!marc) return null
  return MARC_LANGUAGES[marc.toLowerCase()] ?? null
}

export { MARC_LANGUAGES }
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm run test`
Expected: PASS — 4 tests green.

- [ ] **Step 5: Commit**

```bash
git add src/utils/languages.js src/utils/languages.test.js
git commit -m "feat: add MARC->ISO language resolver with tests"
```

---

## Task 3: API data layers

**Files:**
- Create: `src/api/openLibrary.js`
- Create: `src/api/restCountries.js`

- [ ] **Step 1: Create `src/api/openLibrary.js`**

```js
const SEARCH_URL = 'https://openlibrary.org/search.json'

// Searches books by title and returns a normalized list of books.
export async function searchBooks(title) {
  const url = `${SEARCH_URL}?title=${encodeURIComponent(title)}&limit=20`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Open Library request failed: ${response.status}`)
  }
  const data = await response.json()
  return (data.docs ?? []).map(normalizeBook)
}

function normalizeBook(doc) {
  return {
    id: doc.key,
    title: doc.title,
    authors: doc.author_name ?? [],
    year: doc.first_publish_year ?? null,
    languages: doc.language ?? [],
    coverId: doc.cover_i ?? null,
  }
}

// Builds an Open Library cover URL. size: 'S' | 'M' | 'L'.
export function coverUrl(coverId, size = 'M') {
  return `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
}
```

- [ ] **Step 2: Create `src/api/restCountries.js`**

```js
const LANG_URL = 'https://restcountries.com/v3.1/lang'

// Fetches countries whose languages include the given English language name.
// REST Countries returns 404 when no country matches; we treat that as empty.
export async function getCountriesByLanguage(languageName) {
  const url = `${LANG_URL}/${encodeURIComponent(languageName)}?fields=name,latlng,flags,cca2`
  const response = await fetch(url)
  if (response.status === 404) {
    return []
  }
  if (!response.ok) {
    throw new Error(`REST Countries request failed: ${response.status}`)
  }
  const data = await response.json()
  return data.map(normalizeCountry)
}

function normalizeCountry(country) {
  return {
    code: country.cca2,
    name: country.name?.common ?? 'Unknown',
    latlng: country.latlng ?? null,
    flag: country.flags?.png ?? null,
  }
}
```

- [ ] **Step 3: Sanity-check the modules import cleanly**

Run: `node --input-type=module -e "import('./src/api/openLibrary.js').then(m=>console.log(typeof m.searchBooks)); import('./src/api/restCountries.js').then(m=>console.log(typeof m.getCountriesByLanguage))"`
Expected: prints `function` twice (no syntax errors).

- [ ] **Step 4: Commit**

```bash
git add src/api/
git commit -m "feat: add Open Library and REST Countries fetch layers"
```

---

## Task 4: Presentational components

**Files:**
- Create: `src/components/SearchBar.jsx`, `StatusMessage.jsx`, `BookCard.jsx`, `BookList.jsx`, `BookDetails.jsx`, `CountryMap.jsx`

- [ ] **Step 1: Create `src/components/SearchBar.jsx`**

```jsx
import { useState } from 'react'

// Controlled search input that submits a trimmed book title to the parent.
export default function SearchBar({ onSearch, disabled }) {
  const [value, setValue] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const title = value.trim()
    if (title) onSearch(title)
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search a book by title..."
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button type="submit" disabled={disabled}>Search</button>
    </form>
  )
}
```

- [ ] **Step 2: Create `src/components/StatusMessage.jsx`**

```jsx
// Reusable message block for loading, error and empty states.
export default function StatusMessage({ type = 'info', children }) {
  return <p className={`status status--${type}`}>{children}</p>
}
```

- [ ] **Step 3: Create `src/components/BookCard.jsx`**

```jsx
import { coverUrl } from '../api/openLibrary'

// Single book result; clicking the card selects the book.
export default function BookCard({ book, selected, onSelect }) {
  return (
    <li>
      <button
        type="button"
        className={`book-card ${selected ? 'book-card--selected' : ''}`}
        onClick={() => onSelect(book)}
      >
        {book.coverId ? (
          <img src={coverUrl(book.coverId, 'S')} alt={`Cover of ${book.title}`} />
        ) : (
          <span className="book-card__no-cover">No cover</span>
        )}
        <span className="book-card__title">{book.title}</span>
        {book.year && <span className="book-card__year">{book.year}</span>}
      </button>
    </li>
  )
}
```

- [ ] **Step 4: Create `src/components/BookList.jsx`**

```jsx
import BookCard from './BookCard'

// Renders the list of book search results.
export default function BookList({ books, selectedId, onSelect }) {
  return (
    <ul className="book-list">
      {books.map((book) => (
        <BookCard
          key={book.id}
          book={book}
          selected={book.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </ul>
  )
}
```

- [ ] **Step 5: Create `src/components/BookDetails.jsx`**

```jsx
import { coverUrl } from '../api/openLibrary'

// Shows basic information about the selected book.
export default function BookDetails({ book, language }) {
  return (
    <div className="book-details">
      {book.coverId ? (
        <img src={coverUrl(book.coverId, 'M')} alt={`Cover of ${book.title}`} />
      ) : (
        <div className="book-details__no-cover">No cover available</div>
      )}
      <div className="book-details__info">
        <h2>{book.title}</h2>
        <p><strong>Author:</strong> {book.authors.length ? book.authors.join(', ') : 'Unknown'}</p>
        <p><strong>Year:</strong> {book.year ?? 'Unknown'}</p>
        <p><strong>Language:</strong> {language ? language.name : 'Not informed'}</p>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Create `src/components/CountryMap.jsx`**

```jsx
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet'

// World map highlighting the countries related to the selected book's language.
// Uses CircleMarker (no image assets) to avoid Leaflet's default-icon issue under Vite.
export default function CountryMap({ countries }) {
  return (
    <MapContainer center={[20, 0]} zoom={2} className="map" scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {countries
        .filter((country) => country.latlng)
        .map((country) => (
          <CircleMarker
            key={country.code}
            center={country.latlng}
            radius={8}
            pathOptions={{ color: '#c0392b', fillColor: '#e74c3c', fillOpacity: 0.7 }}
          >
            <Popup>
              <strong>{country.name}</strong>
              {country.flag && (
                <div>
                  <img src={country.flag} alt={`Flag of ${country.name}`} width="48" />
                </div>
              )}
            </Popup>
          </CircleMarker>
        ))}
    </MapContainer>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add src/components/
git commit -m "feat: add presentational components"
```

---

## Task 5: App orchestration

**Files:**
- Modify: `src/App.jsx` (replace the placeholder)

- [ ] **Step 1: Replace `src/App.jsx` with the full orchestration**

```jsx
import { useState } from 'react'
import SearchBar from './components/SearchBar'
import BookList from './components/BookList'
import BookDetails from './components/BookDetails'
import CountryMap from './components/CountryMap'
import StatusMessage from './components/StatusMessage'
import { searchBooks } from './api/openLibrary'
import { getCountriesByLanguage } from './api/restCountries'
import { resolveLanguage } from './utils/languages'

const API_ERROR = 'Error while contacting the API. Please try again.'

export default function App() {
  const [books, setBooks] = useState([])
  const [selected, setSelected] = useState(null)
  const [language, setLanguage] = useState(null)
  const [countries, setCountries] = useState([])

  // status: 'idle' | 'loading' | 'done' | 'error'
  const [searchState, setSearchState] = useState({ status: 'idle', error: null })
  // status: 'idle' | 'loading' | 'done' | 'empty' | 'no-language' | 'error'
  const [countryState, setCountryState] = useState({ status: 'idle', error: null })

  async function handleSearch(title) {
    setSearchState({ status: 'loading', error: null })
    setSelected(null)
    setLanguage(null)
    setCountries([])
    setCountryState({ status: 'idle', error: null })
    try {
      const results = await searchBooks(title)
      setBooks(results)
      setSearchState({ status: 'done', error: null })
    } catch {
      setBooks([])
      setSearchState({ status: 'error', error: API_ERROR })
    }
  }

  async function handleSelect(book) {
    setSelected(book)
    setCountries([])
    const lang = resolveLanguage(book.languages[0])
    setLanguage(lang)

    if (!book.languages.length) {
      setCountryState({ status: 'no-language', error: null })
      return
    }
    if (!lang) {
      setCountryState({ status: 'empty', error: null })
      return
    }

    setCountryState({ status: 'loading', error: null })
    try {
      const result = await getCountriesByLanguage(lang.name)
      setCountries(result)
      setCountryState({ status: result.length ? 'done' : 'empty', error: null })
    } catch {
      setCountryState({ status: 'error', error: API_ERROR })
    }
  }

  return (
    <div className="app">
      <header className="app__header">
        <h1>Mapa de Livros</h1>
        <p>Search a book and see the countries related to its main language.</p>
      </header>

      <SearchBar onSearch={handleSearch} disabled={searchState.status === 'loading'} />

      {searchState.status === 'loading' && (
        <StatusMessage type="loading">Searching books...</StatusMessage>
      )}
      {searchState.status === 'error' && (
        <StatusMessage type="error">{searchState.error}</StatusMessage>
      )}
      {searchState.status === 'done' && books.length === 0 && (
        <StatusMessage type="empty">No books found for this title.</StatusMessage>
      )}

      <main className="layout">
        <section className="results">
          {books.length > 0 && (
            <BookList books={books} selectedId={selected?.id} onSelect={handleSelect} />
          )}
        </section>

        <section className="detail">
          {selected && <BookDetails book={selected} language={language} />}

          {countryState.status === 'no-language' && (
            <StatusMessage type="empty">This book has no language information.</StatusMessage>
          )}
          {countryState.status === 'loading' && (
            <StatusMessage type="loading">Loading countries...</StatusMessage>
          )}
          {countryState.status === 'error' && (
            <StatusMessage type="error">{countryState.error}</StatusMessage>
          )}
          {countryState.status === 'empty' && selected && (
            <StatusMessage type="empty">No countries found for this language.</StatusMessage>
          )}

          {countries.length > 0 && <CountryMap countries={countries} />}
        </section>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: Verify the build compiles**

Run: `npm run build`
Expected: `vite build` succeeds with no import/JSX errors.

- [ ] **Step 3: Commit**

```bash
git add src/App.jsx
git commit -m "feat: wire up search -> select -> map flow in App"
```

---

## Task 6: Styling

**Files:**
- Modify: `src/index.css`

- [ ] **Step 1: Replace `src/index.css`**

```css
:root {
  --bg: #f7f7f8;
  --panel: #ffffff;
  --accent: #c0392b;
  --text: #1f2933;
  --muted: #6b7280;
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--text);
}

* { box-sizing: border-box; }

body {
  margin: 0;
  background: var(--bg);
}

.app {
  max-width: 1100px;
  margin: 0 auto;
  padding: 1.5rem;
}

.app__header h1 { margin: 0 0 0.25rem; }
.app__header p { margin: 0 0 1rem; color: var(--muted); }

.search-bar { display: flex; gap: 0.5rem; margin-bottom: 1rem; }
.search-bar input {
  flex: 1;
  padding: 0.6rem 0.8rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
}
.search-bar button {
  padding: 0.6rem 1.2rem;
  border: none;
  border-radius: 6px;
  background: var(--accent);
  color: #fff;
  font-size: 1rem;
  cursor: pointer;
}
.search-bar button:disabled { opacity: 0.6; cursor: default; }

.layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 1.5rem;
  align-items: start;
}
@media (max-width: 760px) {
  .layout { grid-template-columns: 1fr; }
}

.book-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 70vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.book-card {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  width: 100%;
  text-align: left;
  padding: 0.5rem;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  background: var(--panel);
  cursor: pointer;
}
.book-card--selected { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); }
.book-card img { width: 36px; height: 52px; object-fit: cover; border-radius: 3px; }
.book-card__no-cover {
  width: 36px; height: 52px;
  display: flex; align-items: center; justify-content: center;
  font-size: 0.6rem; color: var(--muted);
  background: #f0f0f0; border-radius: 3px;
}
.book-card__title { flex: 1; font-weight: 600; }
.book-card__year { color: var(--muted); font-size: 0.85rem; }

.book-details {
  display: flex;
  gap: 1rem;
  background: var(--panel);
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  padding: 1rem;
  margin-bottom: 1rem;
}
.book-details img { width: 110px; height: auto; border-radius: 4px; }
.book-details__no-cover {
  width: 110px; height: 160px;
  display: flex; align-items: center; justify-content: center; text-align: center;
  color: var(--muted); background: #f0f0f0; border-radius: 4px;
}
.book-details__info h2 { margin-top: 0; }
.book-details__info p { margin: 0.25rem 0; }

.map { height: 440px; width: 100%; border-radius: 8px; }

.status {
  padding: 0.7rem 1rem;
  border-radius: 6px;
  margin: 0.5rem 0;
}
.status--loading { background: #eef2ff; color: #3730a3; }
.status--error { background: #fef2f2; color: #b91c1c; }
.status--empty { background: #f3f4f6; color: var(--muted); }
```

- [ ] **Step 2: Commit**

```bash
git add src/index.css
git commit -m "style: add application styling"
```

---

## Task 7: Manual smoke test

**Files:** none (verification only)

- [ ] **Step 1: Run the full test suite**

Run: `npm run test`
Expected: PASS — language tests green.

- [ ] **Step 2: Build once more**

Run: `npm run build`
Expected: success.

- [ ] **Step 3: Start the dev server and verify in a browser**

Run: `npm run dev` (then open the printed localhost URL)
Manual checks:
- Search `harry potter` → results appear.
- Click a result → details show title/author/year/language/cover.
- Map shows red `CircleMarker`s; clicking one shows country name + flag.
- Search a nonsense string (e.g. `zzzzzzzz`) → "No books found for this title."
- Select a book whose language maps to no countries (e.g. a Latin work) → "No countries found for this language."

Stop the server (Ctrl+C) when done.

---

## Task 8: Documentation deliverables

**Files:**
- Create: `README.md`
- Create: `DOCUMENTACAO.md`

- [ ] **Step 1: Create `README.md`** — run instructions + short decisions section (PT-BR), covering `npm install` / `npm run dev`, the component layout, and the MARC×ISO mapping decision.

- [ ] **Step 2: Create `DOCUMENTACAO.md`** — PT-BR narrative of the whole process and the AI interaction, from interpreting the spec through the design decisions (CSS puro, React Leaflet, CircleMarker), the MARC×ISO code discovery and fix, REST Countries' 404-as-empty behavior, and the TDD step for `resolveLanguage`. This satisfies the assignment's core requirement.

- [ ] **Step 3: Commit**

```bash
git add README.md DOCUMENTACAO.md
git commit -m "docs: add README and AI-process documentation"
```

---

## Task 9: Push to GitHub

**Files:** none

- [ ] **Step 1: Connect the remote**

Run: `git remote add origin https://github.com/danlisb/mapa-livros.git`

- [ ] **Step 2: Push**

Run: `git push -u origin main`
Expected: branch `main` published to GitHub.

---

## Self-review notes

- **Spec coverage:** search (Task 3/4/5), book info incl. cover (Task 4/5), language→countries on map (Task 3/4/5), all 6 edge cases (Task 5), Vitest test (Task 2), README + DOCUMENTACAO (Task 8), `npm install` / `npm run dev` (Task 1/7). All covered.
- **Type consistency:** book shape `{ id, title, authors, year, languages, coverId }` and country shape `{ code, name, latlng, flag }` are produced in Task 3 and consumed unchanged in Tasks 4–5. `resolveLanguage` returns `{ code, name }` (Task 2), used as `language.name` in Tasks 4–5.
- **No placeholders** in code steps; Task 8 prose steps describe document content (the narrative text is authored at execution time from this session).
