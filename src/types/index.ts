export interface ScaleLabels {
  agree?: string    // 1번(동의) 원 하단 텍스트
  middle?: string   // 3번(중간) 원 하단 텍스트
  disagree?: string // 5번(비동의) 원 하단 텍스트
}

export interface ScaleQuestion {
  id: string
  text: string
  type: 'scale'
  axis: string
  direction: 'positive' | 'negative'
  labels?: ScaleLabels
}

export interface RankingOption {
  id: string
  text: string
}

export interface RankingQuestion {
  id: string
  text: string
  type: 'ranking'
  axis: string
  options: RankingOption[]
}

export type Question = ScaleQuestion | RankingQuestion

export interface ScaleAnswer {
  questionId: string
  value: number // 1(매우 동의) ~ 5(매우 비동의)
}

export interface RankingAnswer {
  questionId: string
  ranking: string[] // ranking[0]이 1위, 옵션 id 순서
}

export type Answer = ScaleAnswer | RankingAnswer

export type AxisScores = Record<string, number> // axis → 0~100 normalized

export interface PersonalityType {
  code: string
  name: string
  emoji: string
  description: string
  traits: string[]
}

export interface QuizResult {
  type: PersonalityType
  scores: AxisScores
}
