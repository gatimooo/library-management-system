import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useReadingList } from '../context/ReadingListContext'

const linkClass = ({ isActive }) =>
  `hover:text-indigo-600 ${isActive ? 'font-semibold text-indigo-600' : 'text-gray-700'}`

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth()
  const { readingList } = useReadingList()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
        <Link to="/" className="text-xl font-bold">
          📚 Library Catalog
        </Link>

        <nav className="flex flex-1 flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <NavLink to="/" end className={linkClass}>
            Catalog
          </NavLink>
          <NavLink to="/reading-list" className={linkClass}>
            Reading list
            <span className="ml-1 rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
              {readingList.length}
            </span>
          </NavLink>
          <NavLink to="/book-space" className={linkClass}>
            Book a space
          </NavLink>
          <NavLink to="/my-requests" className={linkClass}>
            My requests
          </NavLink>
        </nav>

        <div className="flex items-center gap-3 text-sm">
          {isAuthenticated ? (
            <>
              <span className="text-gray-600">Hi, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="rounded border px-3 py-1 hover:bg-gray-100"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-indigo-600">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded bg-indigo-600 px-3 py-1 text-white hover:bg-indigo-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
