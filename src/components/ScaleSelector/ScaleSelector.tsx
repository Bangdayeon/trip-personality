import { useEffect, useRef } from 'react'
import rough from 'roughjs'
import { ScaleLabels } from '../../types'

interface ScaleSelectorProps {
  value?: number
  onChange: (value: number) => void
  disabled?: boolean
  labels?: ScaleLabels
}

const POINTS = [1, 2, 3, 4, 5] as const

function getSize(point: number): number {
  const dist = Math.abs(point - 3)
  return [36, 46, 56][dist]
}

function getColors(point: number): { selected: string; unselected: string } {
  if (point <= 2) return { selected: '#10b981', unselected: '#6ee7b7' }
  if (point === 3) return { selected: '#9ca3af', unselected: '#d1d5db' }
  return { selected: '#a855f7', unselected: '#d8b4fe' }
}

interface RoughCircleProps {
  size: number
  selected: boolean
  colors: { selected: string; unselected: string }
}

function RoughCircle({ size, selected, colors }: RoughCircleProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    while (svg.firstChild) svg.removeChild(svg.firstChild)

    const rc = rough.svg(svg)
    const stroke = selected ? colors.selected : colors.unselected
    const diameter = size - 6

    svg.appendChild(rc.circle(size / 2, size / 2, diameter, {
      roughness: 0.8,
      bowing: 0.8,
      stroke,
      strokeWidth: 1.8,
      fill: selected ? colors.selected : 'transparent',
      fillStyle: 'solid',
    }))
  }, [size, selected, colors])

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      style={{ display: 'block', overflow: 'visible' }}
    />
  )
}

function getLabelForPoint(point: number, labels: ScaleLabels): string {
  if (point === 1) return labels.agree ?? ''
  if (point === 3) return labels.middle ?? ''
  if (point === 5) return labels.disagree ?? ''
  return ''
}

function ResponsiveLabel({ text }: { text: string }) {
  const parts = text.split('\n')
  if (parts.length === 1) return <>{text}</>
  return (
    <>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && (
            <>
              <br className="block md:hidden" />
              <span className="hidden md:inline"> </span>
            </>
          )}
          {part}
        </span>
      ))}
    </>
  )
}

export function ScaleSelector({ value, onChange, disabled = false, labels }: ScaleSelectorProps) {
  const hasLabels = labels !== undefined

  return (
    <div role="radiogroup" aria-label="동의 척도">
      <div className="flex items-center gap-1 sm:gap-2">
        {POINTS.map((point) => {
          const size = getSize(point)
          const colors = getColors(point)
          return (
            <div key={point} className="flex-1 flex flex-col items-center gap-1">
              <button
                type="button"
                role="radio"
                aria-checked={value === point}
                aria-label={`${point}점`}
                disabled={disabled}
                onClick={() => !disabled && onChange(point)}
                className={`flex items-center justify-center transition-opacity ${
                  disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:opacity-75'
                }`}
                style={{ width: 56, height: 56 }}
              >
                <RoughCircle size={size} selected={value === point} colors={colors} />
              </button>
              {hasLabels && (
                <span className="text-sm md:text-lg text-gray-400 text-center leading-tight min-h-[1rem] px-0.5 w-full">
                  <ResponsiveLabel text={getLabelForPoint(point, labels)} />
                </span>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
