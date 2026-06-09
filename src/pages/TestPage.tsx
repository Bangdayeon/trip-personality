import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { questions } from '../data/questions'
import { useQuiz } from '../context/QuizContext'
import { Answer, Question, RankingAnswer } from '../types'
import { QuestionItem } from '../components/QuestionItem/QuestionItem'
import { ProgressBar } from '../components/ProgressBar/ProgressBar'

function isFullyAnswered(answer: Answer | undefined, question: Question): boolean {
  if (!answer) return false
  if (question.type === 'scale') return 'value' in answer
  return 'ranking' in answer && (answer as RankingAnswer).ranking.length === question.options.length
}

export function TestPage() {
  const navigate = useNavigate()
  const { state, dispatch } = useQuiz()
  const { answers } = state

  const [focusedIndex, setFocusedIndex] = useState(0)
  const questionRefs = useRef<(HTMLDivElement | null)[]>([])
  const isMounted = useRef(false)

  const answeredCount = questions.filter((q) =>
    isFullyAnswered(answers.find((a) => a.questionId === q.id), q)
  ).length
  const allAnswered = answeredCount === questions.length

  // 첫 번째 미응답 질문 인덱스 — 이후 질문들은 disabled
  const firstUnansweredIndex = questions.findIndex(
    (q) => !isFullyAnswered(answers.find((a) => a.questionId === q.id), q)
  )
  const isEnabled = (index: number) =>
    firstUnansweredIndex === -1 || index <= firstUnansweredIndex

  // focusedIndex 바뀔 때 해당 질문으로 스크롤 (초기 마운트 제외)
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      return
    }
    questionRefs.current[focusedIndex]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [focusedIndex])

  function handleAnswer(answer: Answer, questionIndex: number) {
    dispatch({ type: 'SET_ANSWER', payload: answer })

    const q = questions[questionIndex]
    const nowComplete =
      q.type === 'scale' ||
      (q.type === 'ranking' &&
        'ranking' in answer &&
        (answer as RankingAnswer).ranking.length === q.options.length)

    if (nowComplete && questionIndex + 1 < questions.length) {
      setFocusedIndex(questionIndex + 1)
    }
  }

  return (
    <>
      <Helmet>
        <title>여행 성격 검사 중 - 여행 성격 테스트</title>
      </Helmet>

      <div className="min-h-screen flex flex-col items-center px-4">
        <div className="w-full max-w-xl">
          {/* 고정 진행률 바 */}
          <div className="sticky top-0 pt-6 pb-4 z-10 -mx-4 px-4 mb-2">
            <ProgressBar current={answeredCount} total={questions.length} />
          </div>

          {/* 전체 질문 세로 나열 */}
          {questions.map((question, index) => {
            const currentAnswer = answers.find((a) => a.questionId === question.id)
            const isFocused = index === focusedIndex

            return (
              <div
                key={question.id}
                ref={(el) => { questionRefs.current[index] = el }}
                onClickCapture={() => setFocusedIndex(index)}
                className={`transition-opacity duration-200 ${isFocused ? 'opacity-100' : 'opacity-50'} ${
                  !isEnabled(index) ? 'pointer-events-none' : ''
                }`}
              >
                <QuestionItem
                  question={question}
                  currentAnswer={currentAnswer}
                  onAnswer={(answer) => handleAnswer(answer, index)}
                />
              </div>
            )
          })}

          {/* 결과 보기 버튼 */}
          <div className="py-12">
            <button
              type="button"
              onClick={() => navigate('/result')}
              disabled={!allAnswered}
              className="w-full text-gray-800 text-4xl font-semibold py-4 transition-opacity hover:opacity-60 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              기록 끝 &gt;&gt;
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
