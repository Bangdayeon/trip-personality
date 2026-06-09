import { useEffect, useRef } from 'react'
import rough from 'roughjs'

interface ProgressBarProps {
  current: number
  total: number
}

const VW = 400
const VH = 22

function rrPath(x: number, y: number, w: number, h: number, r: number): string {
  return `M ${x+r},${y} h ${w-2*r} a ${r},${r} 0 0 1 ${r},${r} v ${h-2*r} a ${r},${r} 0 0 1 -${r},${r} h -${w-2*r} a ${r},${r} 0 0 1 -${r},-${r} v -${h-2*r} a ${r},${r} 0 0 1 ${r},-${r} z`
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const pct = total === 0 ? 0 : current / total

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    while (svg.firstChild) svg.removeChild(svg.firstChild)

    const rc = rough.svg(svg)

    // 빈 트랙
    svg.appendChild(rc.path(rrPath(2, 3, VW - 4, VH - 6, 5), {
      roughness: 0.6,
      bowing: 0.5,
      stroke: '#9ca3af',
      strokeWidth: 1.5,
      fill: 'transparent',
    }))

    // 채워진 바
    if (pct > 0.01) {
      const fillW = Math.max(14, (VW - 4) * pct - 4)
      svg.appendChild(rc.path(rrPath(2, 3, fillW, VH - 6, 5), {
        roughness: 0.6,
        bowing: 0.5,
        stroke: '#5FA9EA',
        strokeWidth: 1.5,
        fill: '#5FA9EA',
        fillStyle: 'hachure',
        hachureAngle: -42,
        hachureGap: 5,
        fillWeight: 1.2,
      }))
    }
  }, [pct])

  return (
    <div style={{ fontFamily: "'Memoment', sans-serif" }}>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm text-gray-600">진행률</span>
        <span className="text-sm text-gray-600">{current} / {total}</span>
      </div>
      <svg
        ref={svgRef}
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-label="검사 진행률"
        viewBox={`0 0 ${VW} ${VH}`}
        width="100%"
        style={{ display: 'block', overflow: 'visible' }}
      />
    </div>
  )
}
