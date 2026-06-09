import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RankingSelector } from './RankingSelector'
import { RankingOption } from '../../types'

const options: RankingOption[] = [
  { id: 'rice', text: '밥' },
  { id: 'bread', text: '빵' },
  { id: 'noodle', text: '면' },
  { id: 'dessert', text: '디저트' },
]

describe('RankingSelector', () => {
  it('renders all option texts', () => {
    render(<RankingSelector options={options} value={[]} onChange={() => {}} />)
    expect(screen.getByText('밥')).toBeInTheDocument()
    expect(screen.getByText('빵')).toBeInTheDocument()
    expect(screen.getByText('면')).toBeInTheDocument()
    expect(screen.getByText('디저트')).toBeInTheDocument()
  })

  it('clicking an unranked option calls onChange with it as first rank', async () => {
    const handleChange = vi.fn()
    render(<RankingSelector options={options} value={[]} onChange={handleChange} />)
    await userEvent.click(screen.getByText('면'))
    expect(handleChange).toHaveBeenCalledWith(['noodle'])
  })

  it('clicking a second option appends it to the ranking', async () => {
    const handleChange = vi.fn()
    render(<RankingSelector options={options} value={['noodle']} onChange={handleChange} />)
    await userEvent.click(screen.getByText('밥'))
    expect(handleChange).toHaveBeenCalledWith(['noodle', 'rice'])
  })

  it('clicking a ranked option removes it from the ranking', async () => {
    const handleChange = vi.fn()
    render(<RankingSelector options={options} value={['noodle', 'rice', 'bread']} onChange={handleChange} />)
    await userEvent.click(screen.getByText('면')) // 면 is rank 1
    expect(handleChange).toHaveBeenCalledWith(['rice', 'bread'])
  })

  it('deselecting a middle-ranked item shifts subsequent ranks down', async () => {
    const handleChange = vi.fn()
    // 면=1위, 밥=2위, 빵=3위
    render(<RankingSelector options={options} value={['noodle', 'rice', 'bread']} onChange={handleChange} />)
    await userEvent.click(screen.getByText('밥')) // 밥 is rank 2
    // 밥 removed → 면=1위, 빵=2위
    expect(handleChange).toHaveBeenCalledWith(['noodle', 'bread'])
  })

  it('shows rank badge on ranked options', () => {
    render(<RankingSelector options={options} value={['noodle', 'rice']} onChange={() => {}} />)
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('unranked options do not show a rank badge', () => {
    render(<RankingSelector options={options} value={['noodle']} onChange={() => {}} />)
    // 면 is rank 1, others are unranked
    // only one badge should exist
    expect(screen.queryByText('2')).not.toBeInTheDocument()
  })
})
