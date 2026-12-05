import { useReadingList } from '../context/ReadingListContext'

export default function ReadingListButton({ book, className = '' }) {
  const { readingList, dispatch } = useReadingList()
  const inList = readingList.some((b) => b.id === book.id)

  const handleClick = (e) => {
    // the button sits inside a card <Link>, so stop the click from navigating
    e.preventDefault()
    e.stopPropagation()
    if (inList) {
      dispatch({ type: 'REMOVE_BOOK', payload: book.id })
    } else {
      dispatch({
        type: 'ADD_BOOK',
        payload: {
          id: book.id,
          title: book.title,
          author: book.author,
          coverImage: book.coverImage,
          genreName: book.genre?.name,
        },
      })
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`rounded border px-3 py-1 text-sm font-medium transition ${
        inList
          ? 'border-green-600 bg-green-50 text-green-700'
          : 'border-indigo-600 text-indigo-600 hover:bg-indigo-50'
      } ${className}`}
    >
      {inList ? '✓ In reading list' : '+ Reading list'}
    </button>
  )
}
