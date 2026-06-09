import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import html2canvas from 'html2canvas'
import rough from 'roughjs'
import { useQuiz } from '../context/QuizContext'
import { questions } from '../data/questions'
import { ScaleAnswer, RankingAnswer } from '../types'

// ── 항목 정의 ─────────────────────────────────────────────────
const SCALE_ROWS: { questionId: string; label: string; emoji: string }[] = [
  { questionId: 'q_plan1',   label: '계획적임',      emoji: '🕖' },
  { questionId: 'q_plan2',   label: '유동적임',      emoji: '🏊‍♀️' },
  { questionId: 'q_plan3',   label: '변수에 강함',   emoji: '💪' },
  { questionId: 'q_act1',    label: '잘 걸음',       emoji: '🚶‍♀️' },
  { questionId: 'q_act2',    label: '부지런함',      emoji: '🏃‍♀️' },
  { questionId: 'q_act3',    label: '알찬 일정 좋아함', emoji: '🌝' },
  { questionId: 'q_act4',    label: '카페 휴식 좋아함', emoji: '☕️' },
  { questionId: 'q_sens1',   label: '더위/추위를 탐', emoji: '☀️' },
  { questionId: 'q_food1',   label: '음식을 가림',   emoji: '🥒' },
  { questionId: 'q_food2',   label: '대기를 잘 함',  emoji: '😑' },
  { questionId: 'q_food3',   label: '술을 마심',     emoji: '🍺' },
  { questionId: 'q_budget1', label: '숙소를 안가림', emoji: '🛌' },
  { questionId: 'q_budget2', label: '돈을 아낌',     emoji: '💸' },
  { questionId: 'q_shop1',   label: '쇼핑을 좋아함', emoji: '🛍️' },
  { questionId: 'q_sub1',    label: '오타쿠임',      emoji: '📚' },
  { questionId: 'q_sight1',  label: '관광지를 좋아함', emoji: '🏜️' },
  { questionId: 'q_photo1',  label: '사진찍기 좋아함', emoji: '📷' },
  { questionId: 'q_urban1',  label: '도시를 좋아함', emoji: '🏙️' },
]

const LEVELS = ['네!!', '네', '보통', '아니오', '아니오!!'] as const

const RANK_ROWS: { questionId: string; label: string; emoji: string }[] = [
  { questionId: 'q_foodrank',    label: '좋아하는 음식', emoji: '🍚' },
  { questionId: 'q_purposerank', label: '여행 목적',     emoji: '🛣️' },
]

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

// ── 5단계 표시 ────────────────────────────────────────────────
function LevelDisplay({ value }: { value: number }) {
  return (
    <span className="text-gray-900 font-bold">{LEVELS[value - 1]}</span>
  )
}

// ── ResultPage ────────────────────────────────────────────────
export function ResultPage() {
  const { state, dispatch } = useQuiz()
  const navigate = useNavigate()
  const cardRef = useRef<HTMLDivElement>(null)
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')

  useEffect(() => {
    if (state.answers.length === 0) navigate('/', { replace: true })
  }, [state.answers.length, navigate])

  function getScaleValue(questionId: string): number | null {
    const a = state.answers.find(
      (a) => a.questionId === questionId && 'value' in a
    ) as ScaleAnswer | undefined
    return a?.value ?? null
  }

  function getRankingText(questionId: string): string | null {
    const a = state.answers.find(
      (a) => a.questionId === questionId && 'ranking' in a
    ) as RankingAnswer | undefined
    const q = questions.find((q) => q.id === questionId)
    if (!a || !q || q.type !== 'ranking') return null
    const map = Object.fromEntries(q.options.map((o) => [o.id, o.text]))
    return a.ranking.map((id) => map[id]).filter(Boolean).join(' > ')
  }

  async function saveImage() {
    if (!cardRef.current) return
    setSaving(true)
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#fdfbf0',
        scale: 2,
        useCORS: true,
      })
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
      )
      const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      const file = new File([blob], '나의여행스타일.png', { type: 'image/png' })
      if (isMobile && navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
      } else {
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = '나의여행스타일.png'
        a.click()
        URL.revokeObjectURL(url)
      }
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
        {/* 이름 입력 */}
        <div className="w-full max-w-2xl mb-4 flex items-center gap-2 text-lg text-gray-700">
          <span>이름</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="홍길동"
            className="bg-transparent border-b border-gray-400 outline-none flex-1 text-lg text-gray-800"
            style={{ fontFamily: "'KyoboHandwriting', sans-serif" }}
          />
        </div>

        <div
          ref={cardRef}
          className="relative w-full max-w-2xl"
          style={{ background: '#fdfbf0' }}
        >
          <RoughCardBorder targetRef={cardRef} />

          <div className="relative z-10 p-8">
            <p className="text-2xl text-gray-800 mb-6 text-center">
              {name.trim() ? `${name.trim()}의 여행 스타일` : '나의 여행 스타일'}
            </p>

            {/* 2열 테이블 (1~18) */}
            <div className="w-full flex gap-3">
              {([SCALE_ROWS.slice(0, 9), SCALE_ROWS.slice(9, 18)] as const).map((rows, colIdx) => (
                <div key={colIdx} className="flex-1 min-w-0 border-t border-gray-300">
                  {rows.map(({ questionId, label, emoji }) => {
                    const val = getScaleValue(questionId)
                    return (
                      <div key={questionId} className="flex border-b border-gray-200">
                        <div className="py-2 px-2 border-r border-gray-200 text-sm text-gray-800 flex items-center gap-1 flex-1">
                          <span className="shrink-0">{emoji}</span>
                          <span>{label}</span>
                        </div>
                        <div className="w-16 py-2 px-2 text-sm flex items-center shrink-0">
                          {val !== null ? <LevelDisplay value={val} /> : <span className="text-gray-300">-</span>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              ))}
            </div>

            {/* 순위 (19~20) - 표 없이 */}
            <div className="mt-4 space-y-2">
              {RANK_ROWS.map(({ questionId, label, emoji }) => {
                const text = getRankingText(questionId)
                return (
                  <div key={questionId} className="flex items-start gap-2 text-sm text-gray-700">
                    <span>{emoji}</span>
                    <span className="text-gray-400 shrink-0">{label}</span>
                    <span>{text ?? <span className="text-gray-300">-</span>}</span>
                  </div>
                )
              })}
            </div>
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
            홈으로
          </Link>
        </div>
      </div>
    </>
  )
}
