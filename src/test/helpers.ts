import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'

export const testPrisma = prisma

export async function createTestUser(overrides: {
  email?: string
  username?: string
  displayName?: string
  password?: string
} = {}) {
  const password = overrides.password || 'testpassword123'
  const passwordHash = await hashPassword(password)

  return prisma.user.create({
    data: {
      email: overrides.email || `test${Date.now()}@test.com`,
      username: overrides.username || `testuser${Date.now()}`,
      displayName: overrides.displayName || 'Test User',
      passwordHash,
    },
  })
}
