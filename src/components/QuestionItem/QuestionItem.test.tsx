import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QuestionItem } from './QuestionItem'
import { RankingQuestion, ScaleQuestion } from '../../types'

const scaleQuestion: ScaleQuestion = {
  id: 'q1',
  type: 'scale',
  text: '여행을 떠나기 전 세밀한 일정표를 만드는 편이다.',
  axis: 'planning',
  direction: 'positive',
}

const rankingQuestion: RankingQuestion = {
  id: 'q_rank',
  type: 'ranking',
  text: '좋아하는 음식 순위를 골라주세요.',
  axis: 'food',
  options: [
    { id: 'rice', text: '밥' },
    { id: 'bread', text: '빵' },
  ],
}

describe('QuestionItem — scale', () => {
  it('renders the question text', () => {
    render(<QuestionItem question={scaleQuestion} onAnswer={() => {}} />)
    expect(screen.getByText(scaleQuestion.text)).toBeInTheDocument()
  })

  it('renders 5 radio buttons for a scale question', () => {
    render(<QuestionItem question={scaleQuestion} onAnswer={() => {}} />)
    expect(screen.getAllByRole('radio')).toHaveLength(5)
  })

  it('calls onAnswer with questionId and value when scale is selected', async () => {
    const handleAnswer = vi.fn()
    render(<QuestionItem question={scaleQuestion} onAnswer={handleAnswer} />)
    await userEvent.click(screen.getAllByRole('radio')[0])
    expect(handleAnswer).toHaveBeenCalledWith({ questionId: 'q1', value: 1 })
  })

  it('shows the current scale answer as selected', () => {
    render(
      <QuestionItem
        question={scaleQuestion}
        currentAnswer={{ questionId: 'q1', value: 3 }}
        onAnswer={() => {}}
      />
    )
    expect(screen.getAllByRole('radio')[2]).toHaveAttribute('aria-checked', 'true')
  })
})

describe('QuestionItem — ranking', () => {
  it('renders the question text', () => {
    render(<QuestionItem question={rankingQuestion} onAnswer={() => {}} />)
    expect(screen.getByText(rankingQuestion.text)).toBeInTheDocument()
  })

  it('renders option texts for a ranking question', () => {
    render(<QuestionItem question={rankingQuestion} onAnswer={() => {}} />)
    expect(screen.getByText('밥')).toBeInTheDocument()
    expect(screen.getByText('빵')).toBeInTheDocument()
  })

  it('calls onAnswer with ranking when option is clicked', async () => {
    const handleAnswer = vi.fn()
    render(<QuestionItem question={rankingQuestion} onAnswer={handleAnswer} />)
    await userEvent.click(screen.getByText('밥'))
    expect(handleAnswer).toHaveBeenCalledWith({ questionId: 'q_rank', ranking: ['rice'] })
  })
})
