import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'

export async function GET() {
  const session = await getSession()

  if (!session.userId) {
    return NextResponse.json(
      { success: false, error: 'Not authenticated' } satisfies ApiResponse<never>,
      { status: 401 }
    )
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      email: true,
      username: true,
      displayName: true,
      bio: true,
      createdAt: true,
    },
  })

  if (!user) {
    return NextResponse.json(
      { success: false, error: 'User not found' } satisfies ApiResponse<never>,
      { status: 404 }
    )
  }

  return NextResponse.json(
    { success: true, data: user } satisfies ApiResponse<typeof user>
  )
}
