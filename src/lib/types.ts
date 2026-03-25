export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface SessionData {
  userId: number
  username: string
}
