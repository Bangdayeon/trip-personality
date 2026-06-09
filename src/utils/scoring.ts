import { Answer, AxisScores, PersonalityType, Question } from '../types'
import { personalities } from '../data/personalities'

export function calculateAxisScores(answers: Answer[], questions: Question[]): AxisScores {
  const axisTotals: Record<string, { sum: number; count: number }> = {}

  for (const answer of answers) {
    if (!('value' in answer)) continue // ranking answer — skip

    const question = questions.find((q) => q.id === answer.questionId)
    if (!question || question.type !== 'scale') continue

    const { axis, direction } = question
    if (!axisTotals[axis]) {
      axisTotals[axis] = { sum: 0, count: 0 }
    }

    // 5점 척도: positive → value 1 = 100, value 5 = 0
    //            negative → value 1 = 0,   value 5 = 100
    const normalized =
      direction === 'positive'
        ? ((5 - answer.value) / 4) * 100
        : ((answer.value - 1) / 4) * 100

    axisTotals[axis].sum += normalized
    axisTotals[axis].count += 1
  }

  const scores: AxisScores = {}
  for (const [axis, { sum, count }] of Object.entries(axisTotals)) {
    scores[axis] = Math.round(sum / count)
  }
  return scores
}

export function determinePersonalityType(scores: AxisScores): PersonalityType {
  const isPlanner = (scores['planning'] ?? 50) >= 50
  const isSocial = (scores['social'] ?? 50) >= 50

  if (isPlanner && isSocial) return personalities['planner-social']
  if (isPlanner && !isSocial) return personalities['planner-solo']
  if (!isPlanner && isSocial) return personalities['free-social']
  return personalities['free-solo']
}
