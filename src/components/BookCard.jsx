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
