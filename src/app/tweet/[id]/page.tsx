'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { TweetCard } from '@/components/TweetCard'
import { TweetComposer } from '@/components/TweetComposer'
import Link from 'next/link'

interface TweetData {
  id: number
  content: string
  createdAt: string
  author: { id: number; username: string; displayName: string }
  _count: { likes: number; replies: number }
  replies: Array<{
    id: number
    content: string
    createdAt: string
    author: { id: number; username: string; displayName: string }
    _count: { likes: number; replies: number }
  }>
}

interface User {
  id: number
  username: string
}

export default function TweetPage() {
  const params = useParams()
  const tweetId = params.id as string
  const [tweet, setTweet] = useState<TweetData | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [tweetRes, meRes] = await Promise.all([
          fetch(`/api/tweets/${tweetId}`),
          fetch('/api/auth/me'),
        ])

        const tweetData = await tweetRes.json()
        const meData = await meRes.json()

        if (!tweetData.success) {
          setNotFound(true)
          setLoading(false)
          return
        }

        setTweet(tweetData.data)
        if (meData.success) setCurrentUser(meData.data)
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [tweetId])

  if (loading) {
    return <div className="flex justify-center py-8 text-zinc-500">Loading...</div>
  }

  if (notFound || !tweet) {
    return <div className="flex justify-center py-8 text-zinc-500">Tweet not found</div>
  }

  const timestamp = new Date(tweet.createdAt).toLocaleString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })

  const initial = tweet.author.displayName.charAt(0).toUpperCase()
  const avatarColor = `hsl(${tweet.author.username.charCodeAt(0) * 37 % 360}, 70%, 50%)`

  return (
    <div>
      <div className="border-b border-zinc-800 px-4 py-3">
        <h1 className="text-xl font-bold text-white">Post</h1>
      </div>

      {/* Main tweet */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center gap-3 mb-3">
          <Link href={`/profile/${tweet.author.username}`}>
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
              style={{ backgroundColor: avatarColor }}
            >
              {initial}
            </div>
          </Link>
          <div>
            <Link href={`/profile/${tweet.author.username}`} className="font-bold text-white hover:underline">
              {tweet.author.displayName}
            </Link>
            <p className="text-zinc-500 text-sm">@{tweet.author.username}</p>
          </div>
        </div>

        <p className="text-white text-lg whitespace-pre-wrap break-words">{tweet.content}</p>

        <p className="text-zinc-500 text-sm mt-3 border-b border-zinc-800 pb-3">{timestamp}</p>

        <div className="flex gap-6 py-3 text-sm border-b border-zinc-800">
          <span>
            <strong className="text-white">{tweet._count.replies}</strong>{' '}
            <span className="text-zinc-500">Replies</span>
          </span>
          <span>
            <strong className="text-white">{tweet._count.likes}</strong>{' '}
            <span className="text-zinc-500">Likes</span>
          </span>
        </div>
      </div>

      {/* Reply composer */}
      {currentUser && (
        <TweetComposer parentId={tweet.id} placeholder="Post your reply" />
      )}

      {/* Replies */}
      <div>
        {tweet.replies.map((reply) => (
          <TweetCard
            key={reply.id}
            tweet={reply}
            currentUserId={currentUser?.id}
          />
        ))}
      </div>
    </div>
  )
}
