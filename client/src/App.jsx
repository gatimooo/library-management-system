import { Link, Route, Routes } from 'react-router-dom'
import { ReadingListProvider } from './context/ReadingListContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import BookDetail from './pages/BookDetail'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ReadingListPage from './pages/ReadingListPage'
import SpaceBookingPage from './pages/SpaceBookingPage'
import MyRequestsPage from './pages/MyRequestsPage'

export default function App() {
  return (
    <ReadingListProvider>
      <div className="min-h-screen bg-gray-50 text-gray-900">
        <Navbar />

        <main className="mx-auto max-w-6xl px-4 py-6">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books/:id" element={<BookDetail />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/reading-list" element={<ReadingListPage />} />
            <Route
              path="/my-requests"
              element={
                <ProtectedRoute>
                  <MyRequestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/book-space"
              element={
                <ProtectedRoute>
                  <SpaceBookingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="*"
              element={
                <p>
                  Page not found.{' '}
                  <Link to="/" className="text-indigo-600 underline">
                    Back to the catalog
                  </Link>
                </p>
              }
            />
          </Routes>
        </main>
      </div>
    </ReadingListProvider>
  )
}
