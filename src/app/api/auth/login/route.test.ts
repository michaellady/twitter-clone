import { describe, it, expect } from 'vitest'
import { POST } from './route'
import { createTestUser } from '@/test/helpers'

describe('POST /api/auth/login', () => {
  it('logs in with valid credentials', async () => {
    await createTestUser({
      email: 'login@test.com',
      username: 'loginuser',
      password: 'password123',
    })

    const request = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'login@test.com',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.username).toBe('loginuser')
  })

  it('returns 401 for wrong password', async () => {
    await createTestUser({
      email: 'wrong@test.com',
      username: 'wrongpass',
      password: 'correctpassword',
    })

    const request = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'wrong@test.com',
        password: 'wrongpassword',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('returns 401 for non-existent email', async () => {
    const request = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nobody@test.com',
        password: 'password123',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(401)
  })

  it('returns 400 for invalid input', async () => {
    const request = new Request('http://localhost/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'not-an-email',
        password: '',
      }),
    })

    const response = await POST(request)
    expect(response.status).toBe(400)
  })
})
