import { getIronSession } from 'iron-session'
import { cookies } from 'next/headers'
import type { SessionData } from './types'

const sessionPassword = process.env.IRON_SESSION_PASSWORD
if (!sessionPassword) {
  throw new Error('IRON_SESSION_PASSWORD not configured')
}

const sessionOptions = {
  password: sessionPassword,
  cookieName: 'twitter-clone-session',
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  },
}

export async function getSession() {
  const cookieStore = await cookies()
  return getIronSession<SessionData>(cookieStore, sessionOptions)
}
