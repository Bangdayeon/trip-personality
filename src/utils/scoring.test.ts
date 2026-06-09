import { calculateAxisScores, determinePersonalityType } from './scoring'
import { ScaleAnswer, ScaleQuestion } from '../types'

const positiveQ: ScaleQuestion = { id: 'q1', text: '질문', type: 'scale', axis: 'planning', direction: 'positive' }
const negativeQ: ScaleQuestion = { id: 'q2', text: '질문', type: 'scale', axis: 'planning', direction: 'negative' }

describe('calculateAxisScores', () => {
  it('returns 100 for positive question answered with 1 (strongly agree)', () => {
    const answers: ScaleAnswer[] = [{ questionId: 'q1', value: 1 }]
    expect(calculateAxisScores(answers, [positiveQ])['planning']).toBe(100)
  })

  it('returns 0 for positive question answered with 5 (strongly disagree)', () => {
    const answers: ScaleAnswer[] = [{ questionId: 'q1', value: 5 }]
    expect(calculateAxisScores(answers, [positiveQ])['planning']).toBe(0)
  })

  it('returns 0 for negative question answered with 1 (strongly agree)', () => {
    const answers: ScaleAnswer[] = [{ questionId: 'q2', value: 1 }]
    expect(calculateAxisScores(answers, [negativeQ])['planning']).toBe(0)
  })

  it('returns 100 for negative question answered with 5 (strongly disagree)', () => {
    const answers: ScaleAnswer[] = [{ questionId: 'q2', value: 5 }]
    expect(calculateAxisScores(answers, [negativeQ])['planning']).toBe(100)
  })

  it('returns 50 for midpoint value 3', () => {
    const answers: ScaleAnswer[] = [{ questionId: 'q1', value: 3 }]
    expect(calculateAxisScores(answers, [positiveQ])['planning']).toBe(50)
  })

  it('averages multiple answers on the same axis', () => {
    const qs: ScaleQuestion[] = [
      { id: 'q1', text: 't', type: 'scale', axis: 'planning', direction: 'positive' },
      { id: 'q2', text: 't', type: 'scale', axis: 'planning', direction: 'positive' },
    ]
    // q1: value=1 → 100, q2: value=5 → 0 → avg = 50
    const answers: ScaleAnswer[] = [
      { questionId: 'q1', value: 1 },
      { questionId: 'q2', value: 5 },
    ]
    expect(calculateAxisScores(answers, qs)['planning']).toBe(50)
  })

  it('calculates scores for multiple axes independently', () => {
    const qs: ScaleQuestion[] = [
      { id: 'q1', text: 't', type: 'scale', axis: 'planning', direction: 'positive' },
      { id: 'q2', text: 't', type: 'scale', axis: 'social', direction: 'positive' },
    ]
    const answers: ScaleAnswer[] = [
      { questionId: 'q1', value: 1 }, // planning = 100
      { questionId: 'q2', value: 5 }, // social = 0
    ]
    const scores = calculateAxisScores(answers, qs)
    expect(scores['planning']).toBe(100)
    expect(scores['social']).toBe(0)
  })

  it('returns empty object for empty answers', () => {
    expect(calculateAxisScores([], [positiveQ])).toEqual({})
  })

  it('ignores answers without matching questions', () => {
    const answers: ScaleAnswer[] = [{ questionId: 'nonexistent', value: 1 }]
    expect(calculateAxisScores(answers, [positiveQ])).toEqual({})
  })

  it('skips ranking answers (no value field)', () => {
    const rankingAnswer = { questionId: 'q_rank', ranking: ['a', 'b'] }
    // ranking answer should not be processed as scale
    const scores = calculateAxisScores([rankingAnswer as never], [positiveQ])
    expect(scores).toEqual({})
  })
})

describe('determinePersonalityType', () => {
  it('returns planner-social for high planning and high social scores', () => {
    expect(determinePersonalityType({ planning: 70, social: 70 }).code).toBe('planner-social')
  })

  it('returns planner-solo for high planning and low social scores', () => {
    expect(determinePersonalityType({ planning: 70, social: 30 }).code).toBe('planner-solo')
  })

  it('returns free-social for low planning and high social scores', () => {
    expect(determinePersonalityType({ planning: 30, social: 70 }).code).toBe('free-social')
  })

  it('returns free-solo for low planning and low social scores', () => {
    expect(determinePersonalityType({ planning: 30, social: 30 }).code).toBe('free-solo')
  })

  it('treats exactly 50 as high', () => {
    expect(determinePersonalityType({ planning: 50, social: 50 }).code).toBe('planner-social')
  })
})
