import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import { signupSchema } from '@/lib/validations'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'
import { z } from 'zod'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = signupSchema.parse(body)

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validated.email },
          { username: validated.username },
        ],
      },
    })

    if (existingUser) {
      const field = existingUser.email === validated.email ? 'email' : 'username'
      return NextResponse.json(
        { success: false, error: `${field} already taken` } satisfies ApiResponse<never>,
        { status: 409 }
      )
    }

    const passwordHash = await hashPassword(validated.password)

    const user = await prisma.user.create({
      data: {
        email: validated.email,
        username: validated.username,
        displayName: validated.displayName,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        createdAt: true,
      },
    })

    const session = await getSession()
    session.userId = user.id
    session.username = user.username
    await session.save()

    return NextResponse.json(
      { success: true, data: user } satisfies ApiResponse<typeof user>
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
