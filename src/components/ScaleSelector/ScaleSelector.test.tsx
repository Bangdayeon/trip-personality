import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ScaleSelector } from './ScaleSelector'

describe('ScaleSelector', () => {
  it('renders 5 radio buttons', () => {
    render(<ScaleSelector onChange={() => {}} />)
    expect(screen.getAllByRole('radio')).toHaveLength(5)
  })

  it('calls onChange with correct value when a radio is clicked', async () => {
    const handleChange = vi.fn()
    render(<ScaleSelector onChange={handleChange} />)

    const radios = screen.getAllByRole('radio')
    await userEvent.click(radios[0])
    expect(handleChange).toHaveBeenCalledWith(1)

    await userEvent.click(radios[4])
    expect(handleChange).toHaveBeenCalledWith(5)
  })

  it('marks the selected value as checked', () => {
    render(<ScaleSelector value={3} onChange={() => {}} />)
    const radios = screen.getAllByRole('radio')
    expect(radios[2]).toHaveAttribute('aria-checked', 'true')
    expect(radios[0]).toHaveAttribute('aria-checked', 'false')
  })

  it('does not call onChange when disabled', async () => {
    const handleChange = vi.fn()
    render(<ScaleSelector onChange={handleChange} disabled />)
    await userEvent.click(screen.getAllByRole('radio')[0])
    expect(handleChange).not.toHaveBeenCalled()
  })

  it('each radio has an accessible label', () => {
    render(<ScaleSelector onChange={() => {}} />)
    for (let i = 1; i <= 5; i++) {
      expect(screen.getByRole('radio', { name: `${i}점` })).toBeInTheDocument()
    }
  })

  it('renders agree label text under the first circle when provided', () => {
    render(<ScaleSelector onChange={() => {}} labels={{ agree: '매우 동의' }} />)
    expect(screen.getByText('매우 동의')).toBeInTheDocument()
  })

  it('renders middle label text under the third circle when provided', () => {
    render(<ScaleSelector onChange={() => {}} labels={{ middle: '보통' }} />)
    expect(screen.getByText('보통')).toBeInTheDocument()
  })

  it('renders disagree label text under the fifth circle when provided', () => {
    render(<ScaleSelector onChange={() => {}} labels={{ disagree: '전혀 아님' }} />)
    expect(screen.getByText('전혀 아님')).toBeInTheDocument()
  })
})
