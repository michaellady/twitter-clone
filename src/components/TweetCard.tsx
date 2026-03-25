'use client'

import { useState } from 'react'
import Link from 'next/link'

interface TweetCardProps {
  tweet: {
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
  currentUserId?: number
  onLikeToggle?: (tweetId: number) => void
  isLiked?: boolean
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)

  if (seconds < 60) return `${seconds}s`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d`
  return new Date(dateStr).toLocaleDateString()
}

export function TweetCard({ tweet, currentUserId, onLikeToggle, isLiked = false }: TweetCardProps) {
  const [liked, setLiked] = useState(isLiked)
  const [likeCount, setLikeCount] = useState(tweet._count.likes)
  const [liking, setLiking] = useState(false)

  async function handleLike() {
    if (!currentUserId || liking) return
    setLiking(true)

    const method = liked ? 'DELETE' : 'POST'
    const response = await fetch(`/api/tweets/${tweet.id}/like`, { method })
    const data = await response.json()

    if (data.success) {
      setLiked(!liked)
      setLikeCount((prev) => liked ? prev - 1 : prev + 1)
    }

    setLiking(false)
  }

  const initial = tweet.author.displayName.charAt(0).toUpperCase()
  const avatarColor = `hsl(${tweet.author.username.charCodeAt(0) * 37 % 360}, 70%, 50%)`

  return (
    <div className="border-b border-zinc-800 px-4 py-3 hover:bg-zinc-900/50 transition-colors">
      <div className="flex gap-3">
        <Link href={`/profile/${tweet.author.username}`}>
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
            style={{ backgroundColor: avatarColor }}
          >
            {initial}
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 text-sm">
            <Link href={`/profile/${tweet.author.username}`} className="font-bold text-white hover:underline">
              {tweet.author.displayName}
            </Link>
            <Link href={`/profile/${tweet.author.username}`} className="text-zinc-500">
              @{tweet.author.username}
            </Link>
            <span className="text-zinc-500">·</span>
            <Link href={`/tweet/${tweet.id}`} className="text-zinc-500 hover:underline">
              {timeAgo(tweet.createdAt)}
            </Link>
          </div>

          <Link href={`/tweet/${tweet.id}`}>
            <p className="text-white mt-1 whitespace-pre-wrap break-words">{tweet.content}</p>
          </Link>

          <div className="flex gap-6 mt-2 text-sm">
            <Link
              href={`/tweet/${tweet.id}`}
              className="flex items-center gap-1 text-zinc-500 hover:text-sky-500 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              {tweet._count.replies > 0 && <span>{tweet._count.replies}</span>}
            </Link>

            <button
              onClick={handleLike}
              disabled={!currentUserId}
              className={`flex items-center gap-1 transition-colors ${
                liked ? 'text-pink-500' : 'text-zinc-500 hover:text-pink-500'
              } disabled:opacity-50`}
            >
              <svg className="w-4 h-4" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {likeCount > 0 && <span>{likeCount}</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
