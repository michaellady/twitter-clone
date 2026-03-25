import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const tweetId = parseInt(id, 10)

    if (isNaN(tweetId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid tweet ID' } satisfies ApiResponse<never>,
        { status: 400 }
      )
    }

    const tweet = await prisma.tweet.findUnique({
      where: { id: tweetId },
      include: {
        author: {
          select: { id: true, username: true, displayName: true },
        },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: { id: true, username: true, displayName: true },
            },
            _count: { select: { likes: true, replies: true } },
          },
        },
        _count: { select: { likes: true, replies: true } },
      },
    })

    if (!tweet) {
      return NextResponse.json(
        { success: false, error: 'Tweet not found' } satisfies ApiResponse<never>,
        { status: 404 }
      )
    }

    return NextResponse.json(
      { success: true, data: tweet } satisfies ApiResponse<typeof tweet>
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSession()

    if (!session.userId) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    const { id } = await params
    const tweetId = parseInt(id, 10)

    if (isNaN(tweetId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid tweet ID' } satisfies ApiResponse<never>,
        { status: 400 }
      )
    }

    const tweet = await prisma.tweet.findUnique({
      where: { id: tweetId },
    })

    if (!tweet) {
      return NextResponse.json(
        { success: false, error: 'Tweet not found' } satisfies ApiResponse<never>,
        { status: 404 }
      )
    }

    if (tweet.authorId !== session.userId) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' } satisfies ApiResponse<never>,
        { status: 403 }
      )
    }

    await prisma.tweet.delete({ where: { id: tweetId } })

    return NextResponse.json(
      { success: true } satisfies ApiResponse<never>
    )
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}
