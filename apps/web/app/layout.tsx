import type { Metadata, Viewport } from 'next'
import { VT323, Press_Start_2P } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'

const vt323 = VT323({ 
  subsets: ["latin"],
  variable: '--font-sans',
  weight: ['400']
});

const pressStart = Press_Start_2P({ 
  subsets: ["latin"],
  variable: '--font-display',
  weight: ['400']
});

export const metadata: Metadata = {
  title: 'KiddiCraft - Track Your Little Miner',
  description: 'A Minecraft-themed app to track your child\'s growth, achievements, and memories',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="bg-background">
      <body className={`${vt323.variable} ${pressStart.variable} font-sans`}>
        {children}
        <Analytics />
      </body>
    </html>
  )
}
