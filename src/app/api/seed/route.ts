import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { hashPassword } from '@/lib/auth'
import type { ApiResponse } from '@/lib/types'

export async function POST() {
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json(
      { success: false, error: 'Not available in production' } satisfies ApiResponse<never>,
      { status: 403 }
    )
  }

  try {
    // Clear existing data
    await prisma.like.deleteMany()
    await prisma.follow.deleteMany()
    await prisma.tweet.deleteMany()
    await prisma.user.deleteMany()

    const password = await hashPassword('password123')

    // Create users
    const alice = await prisma.user.create({
      data: {
        email: 'alice@example.com',
        username: 'alice',
        displayName: 'Alice Chen',
        bio: 'Software engineer. Building things on the web.',
        passwordHash: password,
      },
    })

    const bob = await prisma.user.create({
      data: {
        email: 'bob@example.com',
        username: 'bob',
        displayName: 'Bob Martinez',
        bio: 'Designer and coffee enthusiast.',
        passwordHash: password,
      },
    })

    const carol = await prisma.user.create({
      data: {
        email: 'carol@example.com',
        username: 'carol',
        displayName: 'Carol Wu',
        bio: 'Data scientist. Opinions are my own.',
        passwordHash: password,
      },
    })

    const dave = await prisma.user.create({
      data: {
        email: 'dave@example.com',
        username: 'dave',
        displayName: 'Dave Johnson',
        bio: 'Full-stack developer. Open source contributor.',
        passwordHash: password,
      },
    })

    // Create follow relationships
    await prisma.follow.createMany({
      data: [
        { followerId: alice.id, followingId: bob.id },
        { followerId: alice.id, followingId: carol.id },
        { followerId: bob.id, followingId: alice.id },
        { followerId: bob.id, followingId: dave.id },
        { followerId: carol.id, followingId: alice.id },
        { followerId: carol.id, followingId: bob.id },
        { followerId: dave.id, followingId: carol.id },
      ],
    })

    // Create tweets
    const tweet1 = await prisma.tweet.create({
      data: {
        content: 'Just finished building a Twitter clone with Next.js and Prisma. The developer experience is incredible!',
        authorId: alice.id,
      },
    })

    const tweet2 = await prisma.tweet.create({
      data: {
        content: 'Hot take: dark mode is not just a preference, it is a lifestyle.',
        authorId: bob.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'New blog post: "Why SQLite is underrated for local development" — sometimes the simplest solution is the best one.',
        authorId: carol.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'TDD tip: write the test first, even when it feels slow. Future you will thank present you.',
        authorId: dave.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'The best code is the code you do not have to write. YAGNI is not laziness, it is discipline.',
        authorId: alice.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'Just discovered that Tailwind CSS v4 uses a CSS-first config. Game changer for design systems.',
        authorId: bob.id,
      },
    })

    const tweet7 = await prisma.tweet.create({
      data: {
        content: 'What is everyone working on this weekend?',
        authorId: carol.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'Shipped a PR with 100% test coverage today. Feels good.',
        authorId: dave.id,
      },
    })

    // Create replies
    await prisma.tweet.create({
      data: {
        content: 'That is awesome! What was the hardest part?',
        authorId: bob.id,
        parentId: tweet1.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'Agreed! My eyes thank me every day.',
        authorId: carol.id,
        parentId: tweet2.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'Building a side project with Rust and WebAssembly!',
        authorId: alice.id,
        parentId: tweet7.id,
      },
    })

    await prisma.tweet.create({
      data: {
        content: 'Learning about vector databases. Fascinating stuff.',
        authorId: dave.id,
        parentId: tweet7.id,
      },
    })

    // Create likes
    await prisma.like.createMany({
      data: [
        { userId: bob.id, tweetId: tweet1.id },
        { userId: carol.id, tweetId: tweet1.id },
        { userId: dave.id, tweetId: tweet1.id },
        { userId: alice.id, tweetId: tweet2.id },
        { userId: carol.id, tweetId: tweet2.id },
        { userId: alice.id, tweetId: tweet7.id },
        { userId: bob.id, tweetId: tweet7.id },
      ],
    })

    return NextResponse.json({
      success: true,
      data: {
        users: 4,
        tweets: 12,
        follows: 7,
        likes: 7,
        message: 'All users have password: password123',
      },
    })
  } catch {
    return NextResponse.json(
      { success: false, error: 'Failed to seed database' } satisfies ApiResponse<never>,
      { status: 500 }
    )
  }
}
