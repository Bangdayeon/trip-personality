import { Answer, Question, RankingAnswer, ScaleAnswer } from '../../types'
import { ScaleSelector } from '../ScaleSelector/ScaleSelector'
import { RankingSelector } from '../RankingSelector/RankingSelector'

interface QuestionItemProps {
  question: Question
  currentAnswer?: Answer
  onAnswer: (answer: Answer) => void
}

export function QuestionItem({ question, currentAnswer, onAnswer }: QuestionItemProps) {
  return (
    <div className="py-6">
      <p className="text-2xl font-semibold text-gray-800 mb-6" style={{ fontFamily: "'KyoboHandwriting', sans-serif" }}>{question.text}</p>

      {question.type === 'scale' ? (
        <ScaleSelector
          value={(currentAnswer as ScaleAnswer | undefined)?.value}
          onChange={(value) => onAnswer({ questionId: question.id, value })}
          labels={question.labels}
        />
      ) : (
        <RankingSelector
          options={question.options}
          value={(currentAnswer as RankingAnswer | undefined)?.ranking ?? []}
          onChange={(ranking) => onAnswer({ questionId: question.id, ranking })}
        />
      )}

      <hr className="mt-6 border-gray-100" />
    </div>
  )
}
