import type { Metadata } from 'next'
import { Geist } from 'next/font/google'
import './globals.css'
import { NavWrapper } from '@/components/NavWrapper'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'Twitter Clone',
  description: 'A simplified Twitter clone for learning full-stack development',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased dark`}>
      <body className="min-h-full bg-black text-white font-[family-name:var(--font-geist-sans)]">
        <NavWrapper />
        <main className="max-w-xl mx-auto">
          {children}
        </main>
      </body>
    </html>
  )
}
