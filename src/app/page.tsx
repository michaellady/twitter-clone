'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { TweetCard } from '@/components/TweetCard'
import { TweetComposer } from '@/components/TweetComposer'

interface Tweet {
  id: number
  content: string
  createdAt: string
  author: {
    id: number
    username: string
    displayName: string
  }
  _count: {
    likes: number
    replies: number
  }
}

interface User {
  id: number
  username: string
  displayName: string
}

export default function HomePage() {
  const [tweets, setTweets] = useState<Tweet[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    async function load() {
      try {
        const meRes = await fetch('/api/auth/me')
        const meData = await meRes.json()

        if (!meData.success) {
          router.push('/login')
          return
        }

        setUser(meData.data)

        const tweetsRes = await fetch('/api/tweets')
        const tweetsData = await tweetsRes.json()

        if (tweetsData.success) {
          setTweets(tweetsData.data)
        }
      } catch {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [router])

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="text-zinc-500">Loading...</div>
      </div>
    )
  }

  return (
    <div>
      <div className="border-b border-zinc-800 px-4 py-3">
        <h1 className="text-xl font-bold text-white">Home</h1>
      </div>

      {user && <TweetComposer />}

      <div>
        {tweets.length === 0 ? (
          <div className="px-4 py-8 text-center text-zinc-500">
            No tweets yet. Be the first to post!
          </div>
        ) : (
          tweets.map((tweet) => (
            <TweetCard
              key={tweet.id}
              tweet={tweet}
              currentUserId={user?.id}
            />
          ))
        )}
      </div>
    </div>
  )
}
