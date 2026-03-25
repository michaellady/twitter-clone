import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import { createTweetSchema } from '@/lib/validations'
import type { ApiResponse } from '@/lib/types'
import { z } from 'zod'

export async function POST(request: Request) {
  try {
    const session = await getSession()

    if (!session.userId) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    const body = await request.json()
    const validated = createTweetSchema.parse(body)

    const tweet = await prisma.tweet.create({
      data: {
        content: validated.content,
        authorId: session.userId,
        parentId: validated.parentId,
      },
      include: {
        author: {
          select: { id: true, username: true, displayName: true },
        },
        _count: { select: { likes: true, replies: true } },
      },
    })

    return NextResponse.json(
      { success: true, data: tweet } satisfies ApiResponse<typeof tweet>
    )
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Validation failed' } satisfies ApiResponse<never>,
        { status: 400 }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const session = await getSession()

    if (!session.userId) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    // Get IDs of users the current user follows
    const following = await prisma.follow.findMany({
      where: { followerId: session.userId },
      select: { followingId: true },
    })

    const followingIds = following.map((f) => f.followingId)

    // If following nobody, show global timeline
    const whereClause = followingIds.length > 0
      ? { authorId: { in: [...followingIds, session.userId] }, parentId: null }
      : { parentId: null }

    const tweets = await prisma.tweet.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { id: true, username: true, displayName: true },
        },
        _count: { select: { likes: true, replies: true } },
      },
    })

    return NextResponse.json(
      { success: true, data: tweets } satisfies ApiResponse<typeof tweets>
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}
