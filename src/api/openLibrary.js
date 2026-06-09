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
