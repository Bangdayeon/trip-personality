import { PersonalityType } from '../types'

export const personalities: Record<string, PersonalityType> = {
  'planner-social': {
    code: 'planner-social',
    name: '함께하는 탐험가',
    emoji: '🗺️',
    description:
      '계획을 꼼꼼히 세우고 사람들과 함께 여행을 즐기는 타입이에요. 철저한 준비와 활발한 소통으로 모두가 만족하는 여행을 만들어갑니다.',
    traits: ['철저한 일정 관리', '팀워크 중시', '현지인과의 교류 즐김', '안전하고 알찬 여행'],
  },
  'planner-solo': {
    code: 'planner-solo',
    name: '꼼꼼한 솔로 여행자',
    emoji: '📋',
    description:
      '혼자만의 완벽한 여행을 계획하는 타입이에요. 세밀한 준비와 자신만의 페이스로 깊이 있는 여행을 즐깁니다.',
    traits: ['완벽한 사전 준비', '나만의 여행 루트', '효율적인 동선', '깊이 있는 경험'],
  },
  'free-social': {
    code: 'free-social',
    name: '자유로운 소셜 여행자',
    emoji: '🌟',
    description:
      '계획 없이 자유롭게 사람들과 어울리며 여행하는 타입이에요. 뜻밖의 만남과 우연한 발견이 최고의 여행을 만든다고 믿습니다.',
    traits: ['즉흥적인 결정', '새로운 만남 환영', '에너지 넘치는 여행', '예상치 못한 모험'],
  },
  'free-solo': {
    code: 'free-solo',
    name: '홀로 자유여행자',
    emoji: '🎒',
    description:
      '자유롭게 혼자만의 여행을 즐기는 타입이에요. 그 어떤 구속도 없이 발길 닿는 대로 여행하며 진정한 자유를 만끽합니다.',
    traits: ['완전한 자유', '즉흥적인 여정', '자기 자신과의 시간', '발길 닿는 대로'],
  },
}
