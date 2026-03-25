'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { TweetCard } from '@/components/TweetCard'
import { FollowButton } from '@/components/FollowButton'

interface ProfileData {
  id: number
  username: string
  displayName: string
  bio: string | null
  createdAt: string
  _count: {
    followers: number
    following: number
    tweets: number
  }
  tweets: Array<{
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

export default function ProfilePage() {
  const params = useParams()
  const username = params.username as string
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isFollowing, setIsFollowing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const [profileRes, meRes] = await Promise.all([
          fetch(`/api/users/${username}`),
          fetch('/api/auth/me'),
        ])

        const profileData = await profileRes.json()
        const meData = await meRes.json()

        if (!profileData.success) {
          setNotFound(true)
          setLoading(false)
          return
        }

        setProfile(profileData.data)

        if (meData.success) {
          setCurrentUser(meData.data)

          // Check if following
          const followRes = await fetch(`/api/users/${username}/follow`)
          if (followRes.ok) {
            const followData = await followRes.json()
            setIsFollowing(followData.data?.isFollowing || false)
          }
        }
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [username])

  if (loading) {
    return <div className="flex justify-center py-8 text-zinc-500">Loading...</div>
  }

  if (notFound || !profile) {
    return <div className="flex justify-center py-8 text-zinc-500">User not found</div>
  }

  const joinDate = new Date(profile.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const initial = profile.displayName.charAt(0).toUpperCase()
  const avatarColor = `hsl(${profile.username.charCodeAt(0) * 37 % 360}, 70%, 50%)`

  return (
    <div>
      {/* Header */}
      <div className="border-b border-zinc-800 px-4 py-3">
        <h1 className="text-xl font-bold text-white">{profile.displayName}</h1>
        <p className="text-zinc-500 text-sm">{profile._count.tweets} tweets</p>
      </div>

      {/* Profile info */}
      <div className="px-4 py-4 border-b border-zinc-800">
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-white font-bold text-2xl"
            style={{ backgroundColor: avatarColor }}
          >
            {initial}
          </div>
          <FollowButton
            username={profile.username}
            initialFollowing={isFollowing}
            currentUserId={currentUser?.id}
            targetUserId={profile.id}
          />
        </div>

        <h2 className="text-xl font-bold text-white">{profile.displayName}</h2>
        <p className="text-zinc-500">@{profile.username}</p>

        {profile.bio && (
          <p className="text-white mt-2">{profile.bio}</p>
        )}

        <p className="text-zinc-500 text-sm mt-2">Joined {joinDate}</p>

        <div className="flex gap-4 mt-2 text-sm">
          <span>
            <strong className="text-white">{profile._count.following}</strong>{' '}
            <span className="text-zinc-500">Following</span>
          </span>
          <span>
            <strong className="text-white">{profile._count.followers}</strong>{' '}
            <span className="text-zinc-500">Followers</span>
          </span>
        </div>
      </div>

      {/* Tweets */}
      <div>
        {profile.tweets.length === 0 ? (
          <div className="px-4 py-8 text-center text-zinc-500">
            No tweets yet.
          </div>
        ) : (
          profile.tweets.map((tweet) => (
            <TweetCard
              key={tweet.id}
              tweet={tweet}
              currentUserId={currentUser?.id}
            />
          ))
        )}
      </div>
    </div>
  )
}
