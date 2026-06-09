import { useEffect, useRef } from 'react'
import rough from 'roughjs'
import { RankingOption } from '../../types'

interface RankingSelectorProps {
  options: RankingOption[]
  value: string[]
  onChange: (ranking: string[]) => void
}

const BOX = 28

function RoughRankBox({ rank }: { rank: number }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const rotation = useRef((Math.random() - 0.5) * 22)
  const isRanked = rank >= 0

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    while (svg.firstChild) svg.removeChild(svg.firstChild)

    const rc = rough.svg(svg)

    svg.appendChild(rc.rectangle(2, 2, BOX - 4, BOX - 4, {
      roughness: 1.2,
      bowing: 0.8,
      stroke: '#9ca3af',
      strokeWidth: 1.8,
      fill: 'transparent',
    }))

    if (isRanked) {
      const cx = BOX / 2 - 4
      const cy = BOX / 2 + 6
      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text')
      text.setAttribute('x', String(cx))
      text.setAttribute('y', String(cy))
      text.setAttribute('text-anchor', 'middle')
      text.setAttribute('fill', '#E64242')
      text.setAttribute('font-size', '26')
      text.setAttribute('font-weight', 'bold')
      text.setAttribute('font-family', "'GriunPolFairness', sans-serif")
      text.setAttribute('transform', `rotate(${rotation.current}, ${cx}, ${cy})`)
      text.textContent = String(rank + 1)
      svg.appendChild(text)
    }
  }, [rank, isRanked])

  return (
    <svg
      ref={svgRef}
      width={BOX}
      height={BOX}
      style={{ display: 'block', overflow: 'visible', flexShrink: 0 }}
    />
  )
}

export function RankingSelector({ options, value, onChange }: RankingSelectorProps) {
  function handleClick(optionId: string) {
    const currentRank = value.indexOf(optionId)
    if (currentRank >= 0) {
      onChange(value.filter((id) => id !== optionId))
    } else {
      onChange([...value, optionId])
    }
  }

  return (
    <div className="flex flex-row flex-wrap gap-8">
      {options.map((option) => {
        const rank = value.indexOf(option.id)
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => handleClick(option.id)}
            className="flex items-center gap-2 cursor-pointer hover:opacity-70 transition-opacity"
          >
            <RoughRankBox rank={rank} />
            <span className="text-2xl text-gray-800">{option.text}</span>
          </button>
        )
      })}
    </div>
  )
}
