import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'

export async function POST(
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

    const existing = await prisma.like.findUnique({
      where: { userId_tweetId: { userId: session.userId, tweetId } },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Already liked' } satisfies ApiResponse<never>,
        { status: 409 }
      )
    }

    await prisma.like.create({
      data: { userId: session.userId, tweetId },
    })

    return NextResponse.json({ success: true } satisfies ApiResponse<never>)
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

    await prisma.like.deleteMany({
      where: { userId: session.userId, tweetId },
    })

    return NextResponse.json({ success: true } satisfies ApiResponse<never>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}
