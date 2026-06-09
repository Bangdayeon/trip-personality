import { render, screen } from '@testing-library/react'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('renders with role="progressbar"', () => {
    render(<ProgressBar current={3} total={12} />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('has correct aria-valuenow, aria-valuemin, aria-valuemax', () => {
    render(<ProgressBar current={3} total={12} />)
    const bar = screen.getByRole('progressbar')
    expect(bar).toHaveAttribute('aria-valuenow', '3')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '12')
  })

  it('displays progress as "current / total" text', () => {
    render(<ProgressBar current={5} total={12} />)
    expect(screen.getByText('5 / 12')).toBeInTheDocument()
  })

  it('shows 0% at start', () => {
    render(<ProgressBar current={0} total={12} />)
    const inner = document.querySelector('[data-testid="progress-fill"]')
    expect(inner).toHaveStyle({ width: '0%' })
  })

  it('shows 100% when complete', () => {
    render(<ProgressBar current={12} total={12} />)
    const inner = document.querySelector('[data-testid="progress-fill"]')
    expect(inner).toHaveStyle({ width: '100%' })
  })

  it('calculates correct percentage for middle value', () => {
    render(<ProgressBar current={6} total={12} />)
    const inner = document.querySelector('[data-testid="progress-fill"]')
    expect(inner).toHaveStyle({ width: '50%' })
  })
})
