import { describe, it, expect, vi } from 'vitest'
import { POST, DELETE } from './route'
import { createTestUser } from '@/test/helpers'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'

const mockGetSession = vi.mocked(getSession)

describe('POST /api/tweets/[id]/like', () => {
  it('likes a tweet when authenticated', async () => {
    const user = await createTestUser({ username: 'liker', email: 'liker@test.com' })
    const tweet = await prisma.tweet.create({
      data: { content: 'Like me', authorId: user.id },
    })

    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request(`http://localhost/api/tweets/${tweet.id}/like`, {
      method: 'POST',
    })

    const response = await POST(request, { params: Promise.resolve({ id: String(tweet.id) }) })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('returns 401 when not authenticated', async () => {
    const request = new Request('http://localhost/api/tweets/1/like', { method: 'POST' })
    const response = await POST(request, { params: Promise.resolve({ id: '1' }) })
    expect(response.status).toBe(401)
  })

  it('returns 409 when already liked', async () => {
    const user = await createTestUser({ username: 'dupeliker', email: 'dupe@test.com' })
    const tweet = await prisma.tweet.create({
      data: { content: 'Already liked', authorId: user.id },
    })
    await prisma.like.create({ data: { userId: user.id, tweetId: tweet.id } })

    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request(`http://localhost/api/tweets/${tweet.id}/like`, { method: 'POST' })
    const response = await POST(request, { params: Promise.resolve({ id: String(tweet.id) }) })
    expect(response.status).toBe(409)
  })
})

describe('DELETE /api/tweets/[id]/like', () => {
  it('unlikes a tweet when authenticated', async () => {
    const user = await createTestUser({ username: 'unliker', email: 'unliker@test.com' })
    const tweet = await prisma.tweet.create({
      data: { content: 'Unlike me', authorId: user.id },
    })
    await prisma.like.create({ data: { userId: user.id, tweetId: tweet.id } })

    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request(`http://localhost/api/tweets/${tweet.id}/like`, { method: 'DELETE' })
    const response = await DELETE(request, { params: Promise.resolve({ id: String(tweet.id) }) })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })
})
