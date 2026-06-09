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
