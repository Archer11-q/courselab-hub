import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ReactStatusBadge } from '../react-components/ReactStatusBadge'

describe('ReactStatusBadge.tsx', () => {
  it('renders badge status and triggers onPing', () => {
    const onPing = vi.fn()
    render(<ReactStatusBadge label="跨框架运行中" status="online" count={5} onPing={onPing} />)

    expect(screen.getByText('跨框架运行中')).toBeInTheDocument()
    expect(screen.getByText('WC · 5')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button'))
    expect(onPing).toHaveBeenCalledTimes(1)
  })
})
