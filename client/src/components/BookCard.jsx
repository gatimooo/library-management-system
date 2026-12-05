import { Link } from 'react-router-dom'
import ReadingListButton from './ReadingListButton'

export default function BookCard({ book }) {
  const available = book.copiesAvailable > 0

  return (
    <Link
      to={`/books/${book.id}`}
      className="flex flex-col overflow-hidden rounded-lg border bg-white shadow-sm transition hover:shadow-md"
    >
      {book.coverImage ? (
        <img
          src={book.coverImage}
          alt={`Cover of ${book.title}`}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 w-full items-center justify-center bg-gray-200 text-5xl">
          📖
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="font-semibold leading-snug">{book.title}</h3>
        <p className="text-sm text-gray-600">by {book.author}</p>
        <div className="mt-2 flex items-center justify-between text-xs">
          <span className="rounded-full bg-indigo-100 px-2 py-1 text-indigo-700">
            {book.genre?.name}
          </span>
          <span className={available ? 'text-green-700' : 'text-red-600'}>
            {available ? `${book.copiesAvailable} available` : 'Checked out'}
          </span>
        </div>
        <div className="mt-auto pt-3">
          <ReadingListButton book={book} />
        </div>
      </div>
    </Link>
  )
}
