import { prisma } from '@/lib/prisma'
import { vi } from 'vitest'

// Mock iron-session's getSession since cookies() is unavailable outside Next.js
vi.mock('@/lib/session', () => ({
  getSession: vi.fn().mockResolvedValue({
    userId: undefined as number | undefined,
    username: undefined as string | undefined,
    save: vi.fn(),
    destroy: vi.fn(),
  }),
}))

beforeEach(async () => {
  // Clear mock call history but keep the implementation
  vi.clearAllMocks()

  // Re-set the default mock implementation (unauthenticated)
  const { getSession } = await import('@/lib/session')
  vi.mocked(getSession).mockResolvedValue({
    userId: undefined as unknown as number,
    username: undefined as unknown as string,
    save: vi.fn(),
    destroy: vi.fn(),
  })

  await prisma.$executeRawUnsafe('DELETE FROM "Like"')
  await prisma.$executeRawUnsafe('DELETE FROM "Follow"')
  await prisma.$executeRawUnsafe('DELETE FROM "Tweet"')
  await prisma.$executeRawUnsafe('DELETE FROM "User"')
})

afterAll(async () => {
  await prisma.$disconnect()
})
