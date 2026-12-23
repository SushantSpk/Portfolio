import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getMessages, replyToMessage } from '../api/messageApi.js'
import AdminMessages from './AdminMessages.jsx'

vi.mock('../lib/supabaseClient.js', () => ({ supabase: { auth: { signOut: vi.fn() } } }))
vi.mock('../api/messageApi.js', () => ({ getMessages: vi.fn(), replyToMessage: vi.fn(), updateMessageStatus: vi.fn() }))

const messages = [
  { id: '1', name: 'First Person', email: 'first@example.com', status: 'unread', message: 'Hello from the first person', created_at: '2026-12-01T10:00:00Z' },
  { id: '2', name: 'Second Person', email: 'second@example.com', status: 'read', message: 'Hello from the second person', created_at: '2026-12-01T09:00:00Z' },
]
const replyBox = () => screen.getByLabelText('Your reply')
const openMessage = (name) => fireEvent.click(screen.getByRole('button', { name: new RegExp(name) }))

beforeEach(() => {
  window.matchMedia = () => ({ matches: false })
  getMessages.mockReset().mockResolvedValue(messages)
  replyToMessage.mockReset()
})

async function renderInbox() {
  render(<MemoryRouter><AdminMessages /></MemoryRouter>)
  await screen.findByRole('heading', { level: 2, name: 'First Person' })
}

describe('AdminMessages', () => {
  it('keeps an unsent reply with the person it was written for', async () => {
    await renderInbox()
    fireEvent.change(replyBox(), { target: { value: 'Only for the first person' } })

    openMessage('Second Person')
    expect(replyBox().value).toBe('')
    openMessage('First Person')
    expect(replyBox().value).toBe('Only for the first person')
  })

  it('does not call a sent reply a failure when only the list refresh fails', async () => {
    await renderInbox()
    replyToMessage.mockResolvedValueOnce({ message: 'Reply sent.' })
    getMessages.mockRejectedValueOnce(new Error('offline'))
    fireEvent.change(replyBox(), { target: { value: 'Thanks for writing' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send reply' }))

    expect(await screen.findByText('Reply sent to first@example.com.')).toBeTruthy()
    expect(await screen.findByText(/list could not be refreshed/)).toBeTruthy()
    expect(screen.queryByText(/could not be sent/)).toBeNull()
    expect(replyToMessage).toHaveBeenCalledWith('1', 'Thanks for writing')
  })
})
