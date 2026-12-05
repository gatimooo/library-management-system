import { Link } from 'react-router-dom'
import { useReadingList } from '../context/ReadingListContext'

const STATUSES = [
  { value: 'TO_READ', label: 'To read' },
  { value: 'READING', label: 'Reading' },
  { value: 'FINISHED', label: 'Finished' },
]

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()

  if (readingList.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-8 text-center">
        <h1 className="mb-2 text-2xl font-bold">Your reading list is empty</h1>
        <p className="mb-4 text-gray-600">Add books from the catalog to keep track of them here.</p>
        <Link to="/" className="text-indigo-600 underline">
          Browse the catalog
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My reading list ({readingList.length})</h1>
        <button
          onClick={() => {
            if (window.confirm('Remove every book from your reading list?')) {
              dispatch({ type: 'CLEAR_LIST' })
            }
          }}
          className="rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
        >
          Clear all
        </button>
      </div>

      <ul className="space-y-3">
        {readingList.map((b) => (
          <li
            key={b.id}
            className="flex flex-col gap-3 rounded-lg border bg-white p-4 sm:flex-row sm:items-center"
          >
            <div className="flex-1">
              <Link to={`/books/${b.id}`} className="font-semibold hover:text-indigo-600">
                {b.title}
              </Link>
              <p className="text-sm text-gray-600">
                by {b.author}
                {b.genreName ? ` · ${b.genreName}` : ''}
              </p>
            </div>

            <select
              value={b.status}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_STATUS', payload: { id: b.id, status: e.target.value } })
              }
              className="rounded border border-gray-300 bg-white px-2 py-1 text-sm"
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: b.id })}
              className="rounded border px-3 py-1 text-sm text-red-600 hover:bg-red-50"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
