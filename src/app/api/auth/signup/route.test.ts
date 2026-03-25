import { describe, it, expect } from 'vitest'
import { POST } from './route'
import { testPrisma } from '@/test/helpers'

describe('POST /api/auth/signup', () => {
  it('creates a new user with valid data', async () => {
    const request = new Request('http://localhost/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'newuser@test.com',
        username: 'newuser',
        displayName: 'New User',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.username).toBe('newuser')
    expect(data.data.email).toBe('newuser@test.com')
    expect(data.data).not.toHaveProperty('passwordHash')
  })

  it('returns 400 for invalid email', async () => {
    const request = new Request('http://localhost/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'not-an-email',
        username: 'newuser',
        displayName: 'New User',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })

  it('returns 400 for short password', async () => {
    const request = new Request('http://localhost/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test@test.com',
        username: 'newuser',
        displayName: 'New User',
        password: 'short',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })

  it('returns 409 for duplicate email', async () => {
    // Create first user
    await testPrisma.user.create({
      data: {
        email: 'dupe@test.com',
        username: 'original',
        displayName: 'Original',
        passwordHash: 'hash',
      },
    })

    const request = new Request('http://localhost/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dupe@test.com',
        username: 'newuser',
        displayName: 'New User',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(409)
  })

  it('returns 409 for duplicate username', async () => {
    await testPrisma.user.create({
      data: {
        email: 'original@test.com',
        username: 'taken',
        displayName: 'Original',
        passwordHash: 'hash',
      },
    })

    const request = new Request('http://localhost/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'new@test.com',
        username: 'taken',
        displayName: 'New User',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(409)
  })
})
