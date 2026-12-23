import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { sendContactMessage } from '../api/portfolioApi.js'
import Contact from './Contact.jsx'

vi.mock('../api/portfolioApi.js', () => ({ sendContactMessage: vi.fn() }))

const profile = { full_name: 'Test Person', email: '' }
const message = 'I would like to talk about a project.'

function fillAndSend() {
  fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Test Visitor' } })
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'visitor@example.com' } })
  fireEvent.change(screen.getByLabelText('What do you need help with?'), { target: { value: message } })
  fireEvent.click(screen.getByRole('button', { name: 'Send message' }))
}

beforeEach(() => sendContactMessage.mockReset())

describe('Contact', () => {
  it('sends the form and confirms it', async () => {
    sendContactMessage.mockResolvedValueOnce({ message: 'Message received.' })
    render(<Contact profile={profile} />)
    fillAndSend()

    // The button shows its progress ring for a moment before it confirms.
    expect(await screen.findByText(/your message was sent/i, {}, { timeout: 3000 })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sent' })).toBeTruthy()
    expect(screen.getByLabelText('Name').value).toBe('')
    expect(sendContactMessage).toHaveBeenCalledWith({
      name: 'Test Visitor',
      email: 'visitor@example.com',
      company: '',
      message,
      website: '',
    })
  })

  it('says it is sending and ignores a second press', async () => {
    let finish
    sendContactMessage.mockReturnValueOnce(new Promise((resolve) => { finish = resolve }))
    render(<Contact profile={profile} />)
    fillAndSend()

    const button = await screen.findByRole('button', { name: 'Sending...' })
    fireEvent.click(button)
    fireEvent.submit(button.closest('form'))
    expect(sendContactMessage).toHaveBeenCalledTimes(1)

    finish({ message: 'Message received.' })
    expect(await screen.findByRole('button', { name: 'Sent' }, { timeout: 3000 })).toBeTruthy()
  })

  it('shows the reason the server gives when sending fails', async () => {
    const error = Object.assign(new Error('Request failed'), {
      response: { status: 429, data: { error: 'Too many contact submissions. Please try again later.' } },
    })
    sendContactMessage.mockRejectedValueOnce(error)
    render(<Contact profile={profile} />)
    fillAndSend()

    expect(await screen.findByText('Too many contact submissions. Please try again later.')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Send message' })).toBeTruthy()
  })

  it('keeps the spam trap away from people and keyboard users', () => {
    const { container } = render(<Contact profile={profile} />)
    const trap = container.querySelector('input[name="website"]')
    expect(trap.tabIndex).toBe(-1)
    expect(trap.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('shows the email link only once an address is known', () => {
    const { container, rerender } = render(<Contact profile={profile} />)
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull()
    rerender(<Contact profile={{ ...profile, email: 'hello@example.com' }} />)
    expect(container.querySelector('a[href="mailto:hello@example.com"]')).not.toBeNull()
  })
})
