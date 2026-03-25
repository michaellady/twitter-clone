import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyPassword } from '@/lib/auth'
import { loginSchema } from '@/lib/validations'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'
import { z } from 'zod'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const validated = loginSchema.parse(body)

    const user = await prisma.user.findUnique({
      where: { email: validated.email },
    })

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    const isValid = await verifyPassword(validated.password, user.passwordHash)

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid credentials' } satisfies ApiResponse<never>,
        { status: 401 }
      )
    }

    const session = await getSession()
    session.userId = user.id
    session.username = user.username
    await session.save()

    return NextResponse.json(
      {
        success: true,
        data: {
          id: user.id,
          email: user.email,
          username: user.username,
          displayName: user.displayName,
        },
      } satisfies ApiResponse<{ id: number; email: string; username: string; displayName: string }>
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
