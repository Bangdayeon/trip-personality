import { createContext, useContext, useReducer, ReactNode } from 'react'
import { Answer } from '../types'

interface QuizState {
  answers: Answer[]
}

type QuizAction =
  | { type: 'SET_ANSWER'; payload: Answer }
  | { type: 'RESET' }

function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'SET_ANSWER': {
      const filtered = state.answers.filter((a) => a.questionId !== action.payload.questionId)
      return { answers: [...filtered, action.payload] }
    }
    case 'RESET':
      return { answers: [] }
    default:
      return state
  }
}

interface QuizContextValue {
  state: QuizState
  dispatch: React.Dispatch<QuizAction>
}

const QuizContext = createContext<QuizContextValue | null>(null)

export function QuizProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(quizReducer, { answers: [] })
  return <QuizContext.Provider value={{ state, dispatch }}>{children}</QuizContext.Provider>
}

export function useQuiz(): QuizContextValue {
  const ctx = useContext(QuizContext)
  if (!ctx) throw new Error('useQuiz must be used inside QuizProvider')
  return ctx
}
