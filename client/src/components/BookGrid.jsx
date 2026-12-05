import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard'

const LIMIT = 12
const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg border bg-white">
      <div className="h-48 bg-gray-200" />
      <div className="space-y-2 p-4">
        <div className="h-4 w-3/4 rounded bg-gray-200" />
        <div className="h-3 w-1/2 rounded bg-gray-200" />
      </div>
    </div>
  )
}

export default function BookGrid({ genreId, search, sortBy, page, onPageChange }) {
  const [books, setBooks] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books`, {
        params: {
          genreId: genreId || undefined,
          search: search || undefined,
          sortBy,
          page,
          limit: LIMIT,
        },
      })
      .then((res) => {
        if (cancelled) return
        setBooks(res.data.data)
        setMeta(res.data.meta)
      })
      .catch((err) => {
        if (cancelled) return
        console.error(err)
        setError('Could not load books. Check that the API is running.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [genreId, search, sortBy, page])

  if (loading) {
    return (
      <div className={GRID}>
        {Array.from({ length: 8 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
        {error}
      </div>
    )
  }

  if (books.length === 0) {
    return (
      <p className="rounded-lg border bg-white p-8 text-center text-gray-600">
        No books match your search or filter.
      </p>
    )
  }

  return (
    <>
      <p className="mb-3 text-sm text-gray-600">
        {meta.total} book{meta.total === 1 ? '' : 's'} found
      </p>

      <div className={GRID}>
        {books.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>

      {meta.totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={() => onPageChange(page - 1)}
            disabled={page <= 1}
            className="rounded border bg-white px-3 py-1 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-sm">
            Page {meta.page} of {meta.totalPages}
          </span>
          <button
            onClick={() => onPageChange(page + 1)}
            disabled={page >= meta.totalPages}
            className="rounded border bg-white px-3 py-1 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </>
  )
}
