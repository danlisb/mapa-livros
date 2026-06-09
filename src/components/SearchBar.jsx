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
