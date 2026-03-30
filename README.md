# Twitter Clone

A simplified Twitter clone for learning full-stack development concepts. Built entirely with [Everything Claude Code](https://github.com/affaan-m/everything-claude-code) — the agent harness performance optimization system for Claude Code.

## Features

- **Auth** — Email/password signup and login with encrypted session cookies
- **Tweets** — Create, view, and delete tweets (280 char limit)
- **Timeline** — Feed of tweets from followed users, global fallback for new users
- **Replies** — Threaded replies on tweet detail pages
- **Likes** — Like/unlike tweets with real-time count updates
- **Follows** — Follow/unfollow users with follower/following counts
- **Profiles** — User profile pages with bio, join date, and tweet history
- **Dark theme** — Twitter-like dark UI with Tailwind CSS

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Prisma v7** + SQLite
- **iron-session** (encrypted cookies)
- **bcryptjs** (password hashing)
- **Zod** (input validation)
- **Tailwind CSS** (styling)
- **Vitest** (23 tests)

## Getting Started

```bash
# Install dependencies
npm install

# Set up the database
npx prisma migrate dev

# Start the dev server
npm run dev
```

Then visit http://localhost:3000.

### Seed demo data

```bash
curl -X POST http://localhost:3000/api/seed
```

This creates 4 users, 12 tweets, follow relationships, and likes. All users have password: `password123`.

| Email | Username |
|-------|----------|
| alice@example.com | alice |
| bob@example.com | bob |
| carol@example.com | carol |
| dave@example.com | dave |

## Development

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Production build
npx next build
```

## Built With Everything Claude Code

This project was built using [Everything Claude Code (ECC)](https://github.com/affaan-m/everything-claude-code), which provided:

- **TDD workflow** (`skills/tdd-workflow/`) — RED -> GREEN -> REFACTOR cycle for all API routes
- **TypeScript rules** (`rules/typescript/`) — Zod validation, `ApiResponse<T>` envelope, no `any`, proper error handling
- **Coding standards** (`skills/coding-standards/`) — KISS, DRY, YAGNI principles
- **Code review** — Automated review via ECC's code-reviewer agent
- **Planning** (`commands/plan.md`) — Structured implementation planning before writing code
