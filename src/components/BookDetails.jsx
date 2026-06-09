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
