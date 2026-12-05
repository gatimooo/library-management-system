import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import ReadingListButton from '../components/ReadingListButton'

export default function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`)
      .then((res) => {
        if (!cancelled) setBook(res.data)
      })
      .catch((err) => {
        if (cancelled) return
        const status = err.response?.status
        setError(status === 404 || status === 400 ? 'Book not found.' : 'Could not load this book.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [id])

  const back = (
    <Link to="/" className="mb-4 inline-block text-indigo-600 hover:underline">
      ← Back to the catalog
    </Link>
  )

  if (loading) {
    return (
      <div>
        {back}
        <p>Loading book...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div>
        {back}
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      </div>
    )
  }

  const available = book.copiesAvailable > 0

  return (
    <div>
      {back}
      <div className="flex flex-col gap-6 rounded-lg border bg-white p-6 shadow-sm md:flex-row">
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={`Cover of ${book.title}`}
            className="h-72 w-full rounded object-cover md:w-52"
          />
        ) : (
          <div className="flex h-72 w-full items-center justify-center rounded bg-gray-200 text-7xl md:w-52">
            📖
          </div>
        )}

        <div className="flex-1">
          <h1 className="text-3xl font-bold">{book.title}</h1>
          <p className="mt-1 text-lg text-gray-600">by {book.author}</p>

          <span className="mt-3 inline-block rounded-full bg-indigo-100 px-3 py-1 text-sm text-indigo-700">
            {book.genre?.name}
          </span>

          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <dt className="text-gray-500">ISBN</dt>
            <dd>{book.isbn}</dd>
            <dt className="text-gray-500">Published</dt>
            <dd>{book.publishedYear ?? 'Unknown'}</dd>
            <dt className="text-gray-500">Total copies</dt>
            <dd>{book.totalCopies}</dd>
            <dt className="text-gray-500">Availability</dt>
            <dd className={available ? 'font-medium text-green-700' : 'font-medium text-red-600'}>
              {available ? `${book.copiesAvailable} available` : 'All copies checked out'}
            </dd>
          </dl>

          <div className="mt-6">
            <ReadingListButton book={book} />
          </div>
        </div>
      </div>
    </div>
  )
}
