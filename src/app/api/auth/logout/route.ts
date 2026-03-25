import { NextResponse } from 'next/server'
import { getSession } from '@/lib/session'
import type { ApiResponse } from '@/lib/types'

export async function POST() {
  const session = await getSession()
  session.destroy()

  return NextResponse.json(
    { success: true } satisfies ApiResponse<never>
  )
}
