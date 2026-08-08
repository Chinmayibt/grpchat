import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import HomePage from '../pages/HomePage.jsx'

// Stub fetch – home page calls /create_room
const mockFetch = vi.fn(() =>
  Promise.resolve({
    headers: { get: () => '/room/ABC123' },
    url: '/room/ABC123',
  })
)
vi.stubGlobal('fetch', mockFetch)

describe('HomePage', () => {
  it('renders title and "Create a Room" button', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
    expect(screen.getByText('HealthChat')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /create a room/i })).toBeInTheDocument()
  })

  it('shows vital badges', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
    expect(screen.getByText('Heart Rate')).toBeInTheDocument()
    expect(screen.getByText('SpO₂')).toBeInTheDocument()
    expect(screen.getByText('BP')).toBeInTheDocument()
  })

  it('calls /create_room when button is clicked', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )
    await user.click(screen.getByRole('button', { name: /create a room/i }))
    expect(mockFetch).toHaveBeenCalledWith('/create_room', expect.objectContaining({ method: 'POST' }))
  })
})
