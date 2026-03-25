'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface TweetComposerProps {
  parentId?: number
  placeholder?: string
}

const MAX_LENGTH = 280

export function TweetComposer({ parentId, placeholder = "What's happening?" }: TweetComposerProps) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const remaining = MAX_LENGTH - content.length
  const isOverLimit = remaining < 0

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!content.trim() || isOverLimit || loading) return

    setLoading(true)
    setError('')

    try {
      const body: { content: string; parentId?: number } = { content: content.trim() }
      if (parentId) body.parentId = parentId

      const response = await fetch('/api/tweets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error || 'Failed to post')
        setLoading(false)
        return
      }

      setContent('')
      router.refresh()
    } catch {
      setError('Network error')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-b border-zinc-800 px-4 py-3">
      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 px-3 py-1 rounded text-sm mb-2">
          {error}
        </div>
      )}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={placeholder}
        rows={3}
        className="w-full bg-transparent text-white text-lg placeholder-zinc-500 resize-none focus:outline-none"
      />
      <div className="flex items-center justify-between mt-2">
        <span className={`text-sm ${
          remaining < 0 ? 'text-red-500' :
          remaining < 20 ? 'text-yellow-500' :
          'text-zinc-500'
        }`}>
          {remaining}
        </span>
        <button
          type="submit"
          disabled={!content.trim() || isOverLimit || loading}
          className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-bold py-1.5 px-4 rounded-full transition-colors text-sm"
        >
          {loading ? 'Posting...' : parentId ? 'Reply' : 'Post'}
        </button>
      </div>
    </form>
  )
}
