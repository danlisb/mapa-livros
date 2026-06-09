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
