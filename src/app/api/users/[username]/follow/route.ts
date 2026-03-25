import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const session = await getSession()

    if (!session.userId) {
      return NextResponse.json(
        { success: true, data: { isFollowing: false } }
      )
    }

    const { username } = await params

    const target = await prisma.user.findUnique({
      where: { username },
    })

    if (!target) {
      return NextResponse.json(
        { success: true, data: { isFollowing: false } }
      )
    }

    const follow = await prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.userId,
          followingId: target.id,
        },
      },
    })

    return NextResponse.json(
      { success: true, data: { isFollowing: !!follow } }
    )
  } catch {
    return NextResponse.json(
      { success: true, data: { isFollowing: false } }
    )
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const session = await getSession()

    if (!session.userId) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    const { username } = await params

    const target = await prisma.user.findUnique({
      where: { username },
    })

    if (!target) {
      return NextResponse.json(
        { success: false, error: 'User not found' } satisfies ApiResponse<never>,
        { status: 404 }
      )
    }

    if (target.id === session.userId) {
      return NextResponse.json(
        { success: false, error: 'Cannot follow yourself' } satisfies ApiResponse<never>,
        { status: 400 }
      )
    }

    await prisma.follow.upsert({
      where: {
        followerId_followingId: {
          followerId: session.userId,
          followingId: target.id,
        },
      },
      create: { followerId: session.userId, followingId: target.id },
      update: {},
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
  { params }: { params: Promise<{ username: string }> }
) {
  try {
    const session = await getSession()

    if (!session.userId) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    const { username } = await params

    const target = await prisma.user.findUnique({
      where: { username },
    })

    if (!target) {
      return NextResponse.json(
        { success: false, error: 'User not found' } satisfies ApiResponse<never>,
        { status: 404 }
      )
    }

    await prisma.follow.deleteMany({
      where: { followerId: session.userId, followingId: target.id },
    })

    return NextResponse.json({ success: true } satisfies ApiResponse<never>)
  } catch {
    return NextResponse.json(
      { success: false, error: 'Internal server error' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}
