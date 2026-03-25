'use client'

import { useEffect, useState } from 'react'
import { Nav } from './Nav'

interface User {
  id: number
  username: string
  displayName: string
}

export function NavWrapper() {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setUser(data.data)
      })
      .catch(() => {})
  }, [])

  return <Nav user={user} />
}
