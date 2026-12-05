import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import getErrorMessage from '../utils/getErrorMessage'

const API = import.meta.env.VITE_API_URL
const EMPTY = { spaceId: '', date: '', startTime: '', endTime: '' }

export default function SpaceBookingPage() {
  const [spaces, setSpaces] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

  useEffect(() => {
    axios
      .get(`${API}/spaces`)
      .then((res) => setSpaces(res.data))
      .catch(() => setError('Could not load study spaces. Is the API running?'))
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setConfirmation(null)

    if (form.date < today) {
      setError('Please choose today or a future date.')
      return
    }
    if (form.endTime <= form.startTime) {
      setError('The end time must be after the start time.')
      return
    }

    setError(null)
    setSubmitting(true)
    try {
      const res = await axios.post(`${API}/bookings`, {
        spaceId: Number(form.spaceId),
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
      })
      setConfirmation(
        `Booked ${res.data.space.name} on ${form.date}, ${form.startTime}-${form.endTime}.`,
      )
      setForm(EMPTY)
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'Your session expired. Please log out and log in again.'
          : getErrorMessage(err, 'Could not create the booking.'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const inputClass =
    'w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500'

  return (
    <div className="mx-auto max-w-md rounded-lg border bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold">Book a study space</h1>
      <p className="mb-4 text-sm text-gray-600">Pick a room, a date and a time window.</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div role="alert" className="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {confirmation && (
          <div role="status" className="rounded border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {confirmation}{' '}
            <Link to="/my-requests" className="underline">
              View my bookings
            </Link>
          </div>
        )}

        <div>
          <label htmlFor="spaceId" className="mb-1 block text-sm font-medium">
            Study space
          </label>
          <select id="spaceId" name="spaceId" required value={form.spaceId} onChange={handleChange} className={inputClass}>
            <option value="">Select a study space</option>
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.capacity} {s.capacity === 1 ? 'seat' : 'seats'})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="date" className="mb-1 block text-sm font-medium">
            Date
          </label>
          <input id="date" name="date" type="date" required min={today} value={form.date} onChange={handleChange} className={inputClass} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="startTime" className="mb-1 block text-sm font-medium">
              Start time
            </label>
            <input id="startTime" name="startTime" type="time" required value={form.startTime} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label htmlFor="endTime" className="mb-1 block text-sm font-medium">
              End time
            </label>
            <input id="endTime" name="endTime" type="time" required value={form.endTime} onChange={handleChange} className={inputClass} />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Booking...' : 'Request booking'}
        </button>
      </form>
    </div>
  )
}
