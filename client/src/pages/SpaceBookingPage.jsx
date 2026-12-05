import { useState } from 'react'

// Hardcoded for now; next week this list comes from the backend
const SPACES = [
  { id: '1', name: 'Room A (4 seats)' },
  { id: '2', name: 'Room B (6 seats)' },
  { id: '3', name: 'Quiet Study Pod (1 seat)' },
  { id: '4', name: 'Group Room C (10 seats)' },
]

const EMPTY = { spaceId: '', date: '', startTime: '', endTime: '' }

export default function SpaceBookingPage() {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState(null)
  const [confirmation, setConfirmation] = useState(null)
  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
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
    const space = SPACES.find((s) => s.id === form.spaceId)
    // Next week: POST this form state to the API instead of only confirming on screen
    setConfirmation(
      `Request captured: ${space.name} on ${form.date}, ${form.startTime}-${form.endTime}.`,
    )
    setForm(EMPTY)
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
            {confirmation}
          </div>
        )}

        <div>
          <label htmlFor="spaceId" className="mb-1 block text-sm font-medium">
            Study space
          </label>
          <select id="spaceId" name="spaceId" required value={form.spaceId} onChange={handleChange} className={inputClass}>
            <option value="">Select a study space</option>
            {SPACES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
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

        <button type="submit" className="w-full rounded bg-indigo-600 py-2 font-medium text-white hover:bg-indigo-700">
          Request booking
        </button>
      </form>
    </div>
  )
}
