import { createContext, useContext, useEffect, useReducer } from 'react'

const ReadingListContext = createContext(null)
const STORAGE_KEY = 'readingList'

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((b) => b.id === action.payload.id)) return state
      return [...state, { ...action.payload, status: 'TO_READ' }]
    case 'UPDATE_STATUS':
      return state.map((b) =>
        b.id === action.payload.id ? { ...b, status: action.payload.status } : b,
      )
    case 'REMOVE_BOOK':
      return state.filter((b) => b.id !== action.payload)
    case 'CLEAR_LIST':
      return []
    default:
      return state
  }
}

function loadList() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function ReadingListProvider({ children }) {
  const [readingList, dispatch] = useReducer(readingListReducer, [], loadList)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(readingList))
    } catch {
      // storage full or unavailable: the list still works for this session
    }
  }, [readingList])

  return (
    <ReadingListContext.Provider value={{ readingList, dispatch }}>
      {children}
    </ReadingListContext.Provider>
  )
}

export function useReadingList() {
  const ctx = useContext(ReadingListContext)
  if (!ctx) throw new Error('useReadingList must be used inside <ReadingListProvider>')
  return ctx
}
