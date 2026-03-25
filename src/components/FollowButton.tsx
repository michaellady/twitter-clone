'use client'

import { useState } from 'react'

interface FollowButtonProps {
  username: string
  initialFollowing: boolean
  currentUserId?: number
  targetUserId: number
}

export function FollowButton({ username, initialFollowing, currentUserId, targetUserId }: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing)
  const [loading, setLoading] = useState(false)
  const [hover, setHover] = useState(false)

  if (!currentUserId || currentUserId === targetUserId) return null

  async function handleClick() {
    if (loading) return
    setLoading(true)

    const method = following ? 'DELETE' : 'POST'
    const response = await fetch(`/api/users/${username}/follow`, { method })
    const data = await response.json()

    if (data.success) {
      setFollowing(!following)
    }

    setLoading(false)
  }

  return (
    <button
      onClick={handleClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      disabled={loading}
      className={`px-4 py-1.5 rounded-full font-bold text-sm transition-colors ${
        following
          ? hover
            ? 'border border-red-500 text-red-500 bg-transparent'
            : 'border border-zinc-600 text-white bg-transparent'
          : 'bg-white text-black hover:bg-zinc-200'
      }`}
    >
      {following ? (hover ? 'Unfollow' : 'Following') : 'Follow'}
    </button>
  )
}
