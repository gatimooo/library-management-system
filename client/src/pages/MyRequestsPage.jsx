import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import getErrorMessage from '../utils/getErrorMessage'

const API = import.meta.env.VITE_API_URL
const fmt = (d) => (d ? new Date(d).toLocaleDateString() : '-')
const CANCELLABLE = ['REQUESTED', 'APPROVED']

const BADGE = {
  REQUESTED: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  BORROWED: 'bg-indigo-100 text-indigo-800',
  RETURNED: 'bg-green-100 text-green-800',
  OVERDUE: 'bg-red-100 text-red-800',
  CANCELLED: 'bg-gray-200 text-gray-700',
  CONFIRMED: 'bg-green-100 text-green-800',
}

function Badge({ status }) {
  return <span className={`rounded-full px-2 py-1 text-xs font-medium ${BADGE[status]}`}>{status}</span>
}

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(async () => {
    try {
      const [r, b] = await Promise.all([
        axios.get(`${API}/borrow-requests/mine`),
        axios.get(`${API}/bookings/mine`),
      ])
      setRequests(r.data)
      setBookings(b.data)
      setError(null)
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'Your session expired. Please log out and log in again.'
          : getErrorMessage(err, 'Could not load your requests.'),
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const cancel = async (path) => {
    try {
      await axios.patch(`${API}${path}`)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Could not cancel.'))
    }
  }

  if (loading) return <p>Loading...</p>

  return (
    <div className="space-y-8">
      {error && (
        <div role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <section>
        <h1 className="mb-3 text-2xl font-bold">My borrow requests</h1>
        {requests.length === 0 ? (
          <p className="rounded-lg border bg-white p-4 text-gray-600">
            None yet. Add books to your <Link to="/reading-list" className="text-indigo-600 underline">reading list</Link> and request them.
          </p>
        ) : (
          <ul className="space-y-3">
            {requests.map((r) => (
              <li key={r.id} className="flex flex-col gap-2 rounded-lg border bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <Link to={`/books/${r.bookId}`} className="font-semibold hover:text-indigo-600">
                    {r.bookTitle}
                  </Link>
                  <p className="text-sm text-gray-600">
                    by {r.bookAuthor} · requested {fmt(r.requestDate)}
                    {r.dueDate ? ` · due ${fmt(r.dueDate)}` : ''}
                    {r.returnDate ? ` · returned ${fmt(r.returnDate)}` : ''}
                  </p>
                  {r.fineAmount > 0 && (
                    <p className="text-sm font-medium text-red-600">Fine: {r.fineAmount}</p>
                  )}
                </div>
                <Badge status={r.status} />
                {CANCELLABLE.includes(r.status) && (
                  <button
                    onClick={() => cancel(`/borrow-requests/${r.id}/cancel`)}
                    className="rounded border px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                  >
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-2xl font-bold">My space bookings</h2>
        {bookings.length === 0 ? (
          <p className="rounded-lg border bg-white p-4 text-gray-600">
            None yet. <Link to="/book-space" className="text-indigo-600 underline">Book a space</Link>.
          </p>
        ) : (
          <ul className="space-y-3">
            {bookings.map((b) => (
              <li key={b.id} className="flex flex-col gap-2 rounded-lg border bg-white p-4 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <p className="font-semibold">{b.space.name}</p>
                  <p className="text-sm text-gray-600">
                    {b.date.slice(0, 10)} · {b.startTime}-{b.endTime}
                  </p>
                </div>
                <Badge status={b.status} />
                {b.status === 'CONFIRMED' && (
                  <button
                    onClick={() => cancel(`/bookings/${b.id}/cancel`)}
                    className="rounded border px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                  >
                    Cancel
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
