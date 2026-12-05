import { useEffect, useState } from 'react'
import axios from 'axios'
import SearchBar from '../components/SearchBar'
import BookGrid from '../components/BookGrid'

export default function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState('')
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState('title')
  const [genres, setGenres] = useState([])

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/genres`)
      .then((res) => setGenres(res.data))
      .catch((err) => console.error(err))
  }, [])

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  const handleGenre = (e) => {
    setGenreId(e.target.value)
    setPage(1)
  }

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Browse the catalog</h1>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <SearchBar onSearch={handleSearch} />
        </div>
        <select
          value={genreId}
          onChange={handleGenre}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2"
        >
          <option value="">All genres</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => {
            setSortBy(e.target.value)
            setPage(1)
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2"
        >
          <option value="title">Sort by title</option>
          <option value="author">Sort by author</option>
        </select>
      </div>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} page={page} onPageChange={setPage} />
    </div>
  )
}
