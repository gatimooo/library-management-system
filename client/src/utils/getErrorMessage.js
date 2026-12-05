export default function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err.response?.status === 429) {
    return 'Too many attempts. Please wait a minute and try again.'
  }
  const msg = err.response?.data?.message
  if (Array.isArray(msg)) return msg.join('. ')
  if (typeof msg === 'string') return msg
  if (!err.response) return 'Cannot reach the server. Is the API running?'
  return fallback
}
