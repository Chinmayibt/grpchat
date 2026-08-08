import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import RoomPage from '../pages/RoomPage.jsx'

// Stub socket.io-client
vi.mock('socket.io-client', () => ({
  io: () => ({
    on: vi.fn(),
    emit: vi.fn(),
    disconnect: vi.fn(),
  }),
}))

function renderRoom(roomCode = 'TEST01') {
  return render(
    <MemoryRouter initialEntries={[`/room/${roomCode}`]}>
      <Routes>
        <Route path="/room/:roomCode" element={<RoomPage />} />
      </Routes>
    </MemoryRouter>
  )
}

describe('RoomPage', () => {
  it('renders the join modal initially', () => {
    renderRoom()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByText(/join room/i)).toBeInTheDocument()
  })

  it('shows the room code in the modal', () => {
    renderRoom('XYZ789')
    expect(screen.getByText('XYZ789')).toBeInTheDocument()
  })

  it('shows vitals bar after rendering', () => {
    renderRoom()
    expect(screen.getByText('HR')).toBeInTheDocument()
    expect(screen.getByText('SpO₂')).toBeInTheDocument()
  })

  it('hides modal after entering username and clicking Enter Room', async () => {
    const user = userEvent.setup()
    renderRoom()
    await user.type(screen.getByPlaceholderText(/enter your username/i), 'Alice')
    await user.click(screen.getByRole('button', { name: /enter room/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
