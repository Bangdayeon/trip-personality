import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import html2canvas from 'html2canvas'
import rough from 'roughjs'
import { useQuiz } from '../context/QuizContext'
import { questions } from '../data/questions'
import { calculateAxisScores } from '../utils/scoring'
import { RankingAnswer } from '../types'

// ── Axis 표시 설정 ────────────────────────────────────────────
const AXIS_CONFIG: { axis: string; left: string; right: string }[] = [
  { axis: 'planning',    left: '즉흥적', right: '계획적'   },
  { axis: 'activity',   left: '여유',   right: '부지런'   },
  { axis: 'urban',      left: '자연',   right: '도시'     },
  { axis: 'budget',     left: '소비',   right: '절약'     },
  { axis: 'foodie',     left: '힐링',   right: '액티비티' },
  { axis: 'sensitivity',left: '덤덤',    right: '섬세'     },
]

function score5(score: number): string {
  if (score >= 80) return '짱좋음'
  if (score >= 60) return '굿굿'
  if (score >= 40) return '그럭저럭'
  if (score >= 20) return '흠'
  return '그닥'
}

const RANKING_CONFIG: { questionId: string; icon: string }[] = [
  { questionId: 'q_foodrank',    icon: '🍜' },
  { questionId: 'q_purposerank', icon: '✈️' },
]

// ── RoughAxisBar ──────────────────────────────────────────────
const BAR_W = 180
const BAR_H = 22

function RoughAxisBar({ score }: { score: number }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    while (svg.firstChild) svg.removeChild(svg.firstChild)

    const rc = rough.svg(svg)
    const y = BAR_H / 2
    const dotX = 4 + (score / 100) * (BAR_W - 8)

    svg.appendChild(rc.line(4, y, BAR_W - 4, y, {
      roughness: 0.8,
      stroke: '#9ca3af',
      strokeWidth: 1.4,
    }))
    svg.appendChild(rc.circle(dotX, y, 10, {
      roughness: 0.9,
      stroke: '#374151',
      strokeWidth: 1.6,
      fill: '#374151',
      fillStyle: 'solid',
    }))
  }, [score])

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${BAR_W} ${BAR_H}`}
      width={BAR_W}
      height={BAR_H}
      style={{ display: 'block', overflow: 'visible' }}
    />
  )
}

// ── RoughCardBorder ───────────────────────────────────────────
function RoughCardBorder({ targetRef }: { targetRef: React.RefObject<HTMLDivElement> }) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const target = targetRef.current
    const svg = svgRef.current
    if (!target || !svg) return

    function draw() {
      const { width, height } = target!.getBoundingClientRect()
      svg!.setAttribute('width', String(width))
      svg!.setAttribute('height', String(height))
      svg!.setAttribute('viewBox', `0 0 ${width} ${height}`)
      while (svg!.firstChild) svg!.removeChild(svg!.firstChild)

      const rc = rough.svg(svg!)
      svg!.appendChild(rc.rectangle(4, 4, width - 8, height - 8, {
        roughness: 2.2,
        bowing: 1.2,
        stroke: '#6b7280',
        strokeWidth: 2.8,
        fill: 'transparent',
      }))
    }

    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(target)
    return () => ro.disconnect()
  }, [targetRef])

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
    />
  )
}

// ── ResultPage ────────────────────────────────────────────────
export function ResultPage() {
  const { state, dispatch } = useQuiz()
  const navigate = useNavigate()
  const cardRef = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (state.answers.length === 0) navigate('/', { replace: true })
  }, [state.answers.length, navigate])

  const scores = useMemo(
    () => calculateAxisScores(state.answers, questions),
    [state.answers]
  )

  const rankings = useMemo(() => {
    return RANKING_CONFIG.map(({ questionId, icon }) => {
      const answer = state.answers.find(
        (a) => a.questionId === questionId && 'ranking' in a
      ) as RankingAnswer | undefined

      const question = questions.find((q) => q.id === questionId)
      if (!answer || !question || question.type !== 'ranking') return null

      const optionMap = Object.fromEntries(question.options.map((o) => [o.id, o.text]))
      const ranked = answer.ranking.map((id) => optionMap[id]).filter(Boolean)
      return { icon, text: ranked.join(' > ') }
    }).filter(Boolean) as { icon: string; text: string }[]
  }, [state.answers])

  async function saveImage() {
    if (!cardRef.current) return
    setSaving(true)
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#fdfbf0',
        scale: 2,
        useCORS: true,
      })
      const a = document.createElement('a')
      a.href = canvas.toDataURL('image/png')
      a.download = '나의여행스타일.png'
      a.click()
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>나의 여행 스타일 - 결과</title>
      </Helmet>

      <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        {/* 카드 */}
        <div
          ref={cardRef}
          className="relative w-full max-w-sm p-8"
          style={{ background: '#fdfbf0' }}
        >
          <RoughCardBorder targetRef={cardRef} />

          <div className="relative z-10">
            <p className="text-3xl text-gray-800 mb-8 text-center">나의 여행 스타일</p>

            {/* Axis 바 목록 */}
            <div className="flex flex-col items-center gap-5 mb-8">
              {AXIS_CONFIG.map(({ axis, left, right }) => {
                const score = scores[axis]
                if (score === undefined) return null
                return (
                  <div key={axis} className="flex items-center gap-3">
                    <span className="text-lg text-gray-500 w-16 text-right shrink-0">{left}</span>
                    <RoughAxisBar score={score} />
                    <span className="text-lg text-gray-500 w-16 shrink-0">{right}</span>
                  </div>
                )
              })}
            </div>

            {/* 사진 / 쇼핑 텍스트 */}
            <div className="flex justify-center gap-6 mb-6 text-lg text-gray-600">
              <span>📸 사진 {score5(scores['photography'] ?? 50)}</span>
              <span>🛍 쇼핑 {score5(scores['shopping'] ?? 50)}</span>
            </div>

            {/* Ranking 결과 */}
            {rankings.length > 0 && (
              <div className="flex flex-col items-center gap-2">
                {rankings.map(({ icon, text }) => (
                  <p key={icon} className="text-lg text-gray-700 text-center">
                    {icon} {text}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 버튼 */}
        <div className="flex gap-6 mt-8">
          <button
            type="button"
            onClick={saveImage}
            disabled={saving}
            className="text-xl text-gray-700 hover:opacity-60 transition-opacity disabled:opacity-30"
          >
            {saving ? '저장 중...' : '이미지로 저장'}
          </button>
          <Link
            to="/"
            onClick={() => dispatch({ type: 'RESET' })}
            className="text-xl text-gray-400 hover:opacity-60 transition-opacity"
          >
            다시 하기
          </Link>
        </div>
      </div>
    </>
  )
}
