import { describe, it, expect, vi } from 'vitest'
import { GET, POST } from './route'
import { createTestUser } from '@/test/helpers'
import { getSession } from '@/lib/session'

const mockGetSession = vi.mocked(getSession)

describe('POST /api/tweets', () => {
  it('creates a tweet when authenticated', async () => {
    const user = await createTestUser({ username: 'tweeter', email: 'tweeter@test.com' })
    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request('http://localhost/api/tweets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'Hello world!' }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.content).toBe('Hello world!')
    expect(data.data.author.username).toBe('tweeter')
  })

  it('returns 401 when not authenticated', async () => {
    const request = new Request('http://localhost/api/tweets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'Hello world!' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('returns 400 for empty content', async () => {
    const user = await createTestUser({ username: 'empty', email: 'empty@test.com' })
    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request('http://localhost/api/tweets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: '' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })

  it('returns 400 for content over 280 chars', async () => {
    const user = await createTestUser({ username: 'long', email: 'long@test.com' })
    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request('http://localhost/api/tweets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: 'a'.repeat(281) }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })
})

describe('GET /api/tweets', () => {
  it('returns timeline tweets for authenticated user', async () => {
    const user = await createTestUser({ username: 'timeline', email: 'timeline@test.com' })
    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    // Create a tweet for this user
    const { prisma } = await import('@/lib/prisma')
    await prisma.tweet.create({
      data: { content: 'My tweet', authorId: user.id },
    })

    const request = new Request('http://localhost/api/tweets')
    const response = await GET(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.length).toBeGreaterThan(0)
    expect(data.data[0].content).toBe('My tweet')
  })

  it('returns 401 when not authenticated', async () => {
    const request = new Request('http://localhost/api/tweets')
    const response = await GET(request)
    expect(response.status).toBe(401)
  })
})
