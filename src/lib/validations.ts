import { z } from 'zod'

export const signupSchema = z.object({
  email: z.string().email(),
  username: z.string().regex(/^[a-zA-Z0-9_]+$/, 'Username must be alphanumeric').min(3).max(20),
  displayName: z.string().min(1).max(50),
  password: z.string().min(8),
})

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const createTweetSchema = z.object({
  content: z.string().min(1).max(280),
  parentId: z.number().int().optional(),
})

export type SignupInput = z.infer<typeof signupSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CreateTweetInput = z.infer<typeof createTweetSchema>
