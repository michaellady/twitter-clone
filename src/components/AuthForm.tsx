'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface AuthFormProps {
  mode: 'login' | 'signup'
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const formData = new FormData(e.currentTarget)
    const body: Record<string, string> = {}
    formData.forEach((value, key) => {
      body[key] = value as string
    })

    if (mode === 'signup' && body.password !== body.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await response.json()

      if (!data.success) {
        setError(data.error || 'Something went wrong')
        setLoading(false)
        return
      }

      router.push('/')
      router.refresh()
    } catch {
      setError('Network error')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm">
      <h1 className="text-2xl font-bold text-white">
        {mode === 'login' ? 'Log in' : 'Create account'}
      </h1>

      {error && (
        <div className="bg-red-900/50 border border-red-500 text-red-200 px-4 py-2 rounded">
          {error}
        </div>
      )}

      <input
        name="email"
        type="email"
        placeholder="Email"
        required
        className="bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-sky-500"
      />

      {mode === 'signup' && (
        <>
          <input
            name="username"
            type="text"
            placeholder="Username"
            required
            pattern="^[a-zA-Z0-9_]+$"
            minLength={3}
            maxLength={20}
            className="bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-sky-500"
          />
          <input
            name="displayName"
            type="text"
            placeholder="Display name"
            required
            maxLength={50}
            className="bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-sky-500"
          />
        </>
      )}

      <input
        name="password"
        type="password"
        placeholder="Password"
        required
        minLength={8}
        className="bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-sky-500"
      />

      {mode === 'signup' && (
        <input
          name="confirmPassword"
          type="password"
          placeholder="Confirm password"
          required
          className="bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-white placeholder-zinc-500 focus:outline-none focus:border-sky-500"
        />
      )}

      <button
        type="submit"
        disabled={loading}
        className="bg-sky-500 hover:bg-sky-600 disabled:opacity-50 text-white font-bold py-3 px-4 rounded transition-colors"
      >
        {loading ? 'Loading...' : mode === 'login' ? 'Log in' : 'Sign up'}
      </button>

      <p className="text-zinc-500 text-sm text-center">
        {mode === 'login' ? (
          <>
            Don&apos;t have an account?{' '}
            <a href="/signup" className="text-sky-500 hover:underline">Sign up</a>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <a href="/login" className="text-sky-500 hover:underline">Log in</a>
          </>
        )}
      </p>
    </form>
  )
}
