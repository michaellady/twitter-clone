'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface NavProps {
  user?: {
    id: number
    username: string
    displayName: string
  } | null
}

export function Nav({ user }: NavProps) {
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <nav className="border-b border-zinc-800 sticky top-0 bg-black/80 backdrop-blur z-50">
      <div className="max-w-xl mx-auto flex items-center justify-between px-4 h-14">
        <Link href="/" className="text-xl font-bold text-white">
          <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </Link>

        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link
                href={`/profile/${user.username}`}
                className="text-zinc-400 hover:text-white transition-colors text-sm"
              >
                @{user.username}
              </Link>
              <button
                onClick={handleLogout}
                className="text-zinc-400 hover:text-white transition-colors text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-zinc-400 hover:text-white transition-colors text-sm">
                Log in
              </Link>
              <Link
                href="/signup"
                className="bg-white text-black font-bold py-1.5 px-4 rounded-full text-sm hover:bg-zinc-200 transition-colors"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
