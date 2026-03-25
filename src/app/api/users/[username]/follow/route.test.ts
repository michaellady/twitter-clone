import { describe, it, expect, vi } from 'vitest'
import { POST, DELETE } from './route'
import { createTestUser } from '@/test/helpers'
import { getSession } from '@/lib/session'

const mockGetSession = vi.mocked(getSession)

describe('POST /api/users/[username]/follow', () => {
  it('follows a user when authenticated', async () => {
    const follower = await createTestUser({ username: 'follower1', email: 'follower1@test.com' })
    const target = await createTestUser({ username: 'target1', email: 'target1@test.com' })

    mockGetSession.mockResolvedValueOnce({
      userId: follower.id,
      username: follower.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request(`http://localhost/api/users/${target.username}/follow`, {
      method: 'POST',
    })

    const response = await POST(request, { params: Promise.resolve({ username: target.username }) })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })

  it('returns 401 when not authenticated', async () => {
    const request = new Request('http://localhost/api/users/someone/follow', { method: 'POST' })
    const response = await POST(request, { params: Promise.resolve({ username: 'someone' }) })
    expect(response.status).toBe(401)
  })

  it('returns 400 when trying to follow yourself', async () => {
    const user = await createTestUser({ username: 'selffollow', email: 'self@test.com' })

    mockGetSession.mockResolvedValueOnce({
      userId: user.id,
      username: user.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request(`http://localhost/api/users/${user.username}/follow`, {
      method: 'POST',
    })

    const response = await POST(request, { params: Promise.resolve({ username: user.username }) })
    expect(response.status).toBe(400)
  })
})

describe('DELETE /api/users/[username]/follow', () => {
  it('unfollows a user when authenticated', async () => {
    const follower = await createTestUser({ username: 'unfollower', email: 'unfollower@test.com' })
    const target = await createTestUser({ username: 'unfollowed', email: 'unfollowed@test.com' })

    const { prisma } = await import('@/lib/prisma')
    await prisma.follow.create({
      data: { followerId: follower.id, followingId: target.id },
    })

    mockGetSession.mockResolvedValueOnce({
      userId: follower.id,
      username: follower.username,
      save: vi.fn(),
      destroy: vi.fn(),
    })

    const request = new Request(`http://localhost/api/users/${target.username}/follow`, {
      method: 'DELETE',
    })

    const response = await DELETE(request, { params: Promise.resolve({ username: target.username }) })
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
  })
})
